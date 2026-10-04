import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { ApiError, apiRequest } from '@/features/auth/api-client';

export type SyncStatus = 'loading' | 'synced' | 'syncing' | 'offline' | 'conflict' | 'error';

type Field = 'onboardingProfile' | 'fitnessData';
const revisionFields = { onboardingProfile: 'onboardingRevision', fitnessData: 'fitnessRevision' } as const;
const baseFields = { onboardingProfile: 'baseOnboardingRevision', fitnessData: 'baseFitnessRevision' } as const;

type SnapshotResponse = {
  onboardingProfile: unknown | null;
  fitnessData: unknown | null;
  onboardingRevision: number;
  fitnessRevision: number;
  updatedAt: string | null;
};
type SaveResponse = { onboardingRevision: number; fitnessRevision: number; updatedAt: string };
type SyncMeta = { revision: number; dirty: boolean };

const PUSH_DEBOUNCE_MS = 800;
const RETRY_INTERVAL_MS = 30_000;
const MAX_CONFLICT_RETRIES = 3;

// Dong bo 1 vung snapshot theo kieu "local-first":
// - Thay doi tren may duoc danh dau dirty va luu ca co dirty lan revision goc vao AsyncStorage.
// - Mo app: neu may chu co revision moi ma may nay con thay doi chua gui -> merge roi gui lai,
//   thay vi de ban may chu ghi de (truoc day lam mat bua an/set tap ghi luc mat mang).
// - 409 -> tai ban moi, merge, gui lai toi da 3 lan. Loi mang -> giu dirty va thu lai dinh ky.
export function useSnapshotSync<T>(options: {
  userId: string | null;
  enabled: boolean;
  field: Field;
  metaKey: string | null;
  value: T;
  isEmpty: (value: T) => boolean;
  normalizeRemote: (raw: unknown) => T;
  merge: (local: T, remote: T) => T;
  applyRemote: (value: T) => void;
}) {
  const { userId, enabled, field, metaKey, value } = options;
  const [status, setStatus] = useState<SyncStatus>('loading');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const valueRef = useRef(value);
  const revisionRef = useRef(0);
  const dirtyRef = useRef(false);
  const versionRef = useRef(0);
  const inFlightRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pushRef = useRef<(() => Promise<void>) | null>(null);
  const callbacksRef = useRef(options);

  useEffect(() => { callbacksRef.current = options; });
  useEffect(() => { valueRef.current = value; }, [value]);

  const persistMeta = useCallback(() => {
    if (!metaKey) return;
    const meta: SyncMeta = { revision: revisionRef.current, dirty: dirtyRef.current };
    void AsyncStorage.setItem(metaKey, JSON.stringify(meta)).catch(() => undefined);
  }, [metaKey]);

  const apply = useCallback((next: T) => {
    valueRef.current = next;
    callbacksRef.current.applyRemote(next);
  }, []);

  const pull = useCallback(async () => {
    const snapshot = await apiRequest<SnapshotResponse>('/api/user-data');
    const remoteRevision = snapshot[revisionFields[field]];
    const remoteRaw = snapshot[field];
    setLastSyncedAt(snapshot.updatedAt);
    if (remoteRaw === null || remoteRaw === undefined) {
      if (!callbacksRef.current.isEmpty(valueRef.current)) dirtyRef.current = true;
    } else if (remoteRevision !== revisionRef.current) {
      const remote = callbacksRef.current.normalizeRemote(remoteRaw);
      apply(dirtyRef.current ? callbacksRef.current.merge(valueRef.current, remote) : remote);
    }
    revisionRef.current = remoteRevision;
    persistMeta();
  }, [apply, field, persistMeta]);

  const push = useCallback(async () => {
    if (inFlightRef.current || !dirtyRef.current) return;
    inFlightRef.current = true;
    setStatus('syncing');
    const version = versionRef.current;
    try {
      for (let attempt = 0; ; attempt += 1) {
        try {
          const saved = await apiRequest<SaveResponse>('/api/user-data', {
            method: 'PUT',
            body: JSON.stringify({ [field]: valueRef.current, [baseFields[field]]: revisionRef.current }),
          });
          revisionRef.current = saved[revisionFields[field]];
          if (versionRef.current === version) dirtyRef.current = false;
          setLastSyncedAt(saved.updatedAt);
          persistMeta();
          setStatus(dirtyRef.current ? 'syncing' : 'synced');
          return;
        } catch (error) {
          if (error instanceof ApiError && error.status === 409 && attempt < MAX_CONFLICT_RETRIES) {
            await pull();
            continue;
          }
          throw error;
        }
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) setStatus('conflict');
      else if (error instanceof ApiError && error.status >= 400 && error.status < 500 && ![401, 408, 429].includes(error.status)) setStatus('error');
      else setStatus('offline');
    } finally {
      inFlightRef.current = false;
      if (dirtyRef.current && versionRef.current !== version) {
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => void pushRef.current?.(), PUSH_DEBOUNCE_MS);
      }
    }
  }, [field, persistMeta, pull]);

  useEffect(() => { pushRef.current = push; }, [push]);

  // Nap meta + keo ban may chu lan dau.
  useEffect(() => {
    if (!userId || !enabled || !metaKey) return;
    let active = true;
    void (async () => {
      const rawMeta = await AsyncStorage.getItem(metaKey).catch(() => null);
      if (!active) return;
      if (rawMeta) {
        try {
          const meta = JSON.parse(rawMeta) as Partial<SyncMeta>;
          revisionRef.current = Number.isInteger(meta.revision) ? meta.revision! : 0;
          dirtyRef.current = meta.dirty === true;
        } catch {
          dirtyRef.current = !callbacksRef.current.isEmpty(valueRef.current);
        }
      } else {
        // Chua tung dong bo bang co che moi: coi du lieu dang co la chua gui de merge thay vi bi ghi de.
        dirtyRef.current = !callbacksRef.current.isEmpty(valueRef.current);
      }
      try {
        await pull();
        if (!active) return;
        setStatus('synced');
        setReady(true);
        if (dirtyRef.current) await push();
      } catch {
        if (!active) return;
        setStatus('offline');
        setReady(true);
      }
    })();
    return () => { active = false; };
  }, [enabled, metaKey, pull, push, userId]);

  const markDirty = useCallback(() => {
    versionRef.current += 1;
    dirtyRef.current = true;
    persistMeta();
    if (!ready) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => void push(), PUSH_DEBOUNCE_MS);
  }, [persistMeta, push, ready]);

  // Thu lai khi mat mang, va keo ban moi khi app quay lai foreground.
  useEffect(() => {
    if (!ready) return;
    const retry = setInterval(() => { if (dirtyRef.current) void push(); }, RETRY_INTERVAL_MS);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active' || inFlightRef.current) return;
      void pull().then(() => (dirtyRef.current ? push() : setStatus('synced'))).catch(() => setStatus('offline'));
    });
    return () => { clearInterval(retry); subscription.remove(); };
  }, [pull, push, ready]);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  return { status, lastSyncedAt, markDirty, ready };
}
