import type {
  ActivityLevel,
  BiologicalSex,
  CardioPreference,
  EquipmentId,
  FocusVolumeStrategy,
  GoalPace,
  OnboardingProfile,
  PlannedActivity,
  SessionDuration,
  TrainingGoal,
  TrainingLocation,
  TrainingMuscleGroup,
  Weekday,
} from '@fittrack/shared';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { ApiError, apiRequest } from '@/features/auth/api-client';
import { useAuth } from '@/features/auth/auth-context';

const LEGACY_PROFILE_STORAGE_KEY = 'fittrack:onboarding-profile:v2';
const profileStorageKey = (userId: string) => `fittrack:user:${userId}:onboarding-profile:v3`;

export type ProgramOption = {
  id: string;
  name: string;
  split: string;
  summary: string;
  equipmentFit: string;
  recommended?: boolean;
};

const programNames: Record<string, string> = {
  'full-body-balanced': 'Full Body cân bằng', 'full-body-focus': 'Full Body luân phiên',
  'upper-lower': 'Upper / Lower', 'upper-lower-full': 'Upper / Lower / Full',
  ppl: 'Push / Pull / Legs', 'ppl-full': 'PPL + Full Body', 'ul-ppl': 'Upper / Lower + PPL',
  'ppl-x2': 'Push / Pull / Legs ×2', 'upper-lower-x3': 'Upper / Lower ×3',
  hybrid: 'Hybrid linh hoạt',
};

export function getProgramName(programId: string) { return programNames[programId] ?? 'Chương trình cá nhân'; }

type OnboardingDraft = {
  startingWeightKg: number | null;
  goal: TrainingGoal | null;
  goalPace: GoalPace | null;
  age: number | null;
  heightCm: number | null;
  biologicalSex: BiologicalSex | null;
  activityLevel: ActivityLevel | null;
  plannedActivities: PlannedActivity[];
  cardioPreference: CardioPreference;
  equipmentIds: EquipmentId[];
  availableDays: Weekday[];
  sessionDurationMinutes: SessionDuration | null;
  trainingLocation: TrainingLocation | null;
  selectedProgramId: string | null;
  focusMuscleGroups: TrainingMuscleGroup[];
  focusVolumeStrategy: FocusVolumeStrategy;
};

type OnboardingContextValue = {
  draft: OnboardingDraft;
  completedProfile: OnboardingProfile | null;
  isHydrated: boolean;
  updateDraft: (patch: Partial<OnboardingDraft>) => void;
  completeOnboarding: () => boolean;
  updateTrainingPreferences: (patch: Pick<OnboardingProfile, 'focusMuscleGroups' | 'focusVolumeStrategy'>) => void;
  resetOnboarding: () => void;
  syncStatus: 'loading' | 'synced' | 'syncing' | 'offline' | 'conflict';
  lastSyncedAt: string | null;
};

const initialDraft: OnboardingDraft = {
  startingWeightKg: null,
  goal: null,
  goalPace: null,
  age: null,
  heightCm: null,
  biologicalSex: null,
  activityLevel: null,
  plannedActivities: [],
  cardioPreference: 'none',
  equipmentIds: ['bodyweight'],
  availableDays: [],
  sessionDurationMinutes: null,
  trainingLocation: null,
  selectedProgramId: null,
  focusMuscleGroups: [],
  focusVolumeStrategy: 'redistribute',
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function getProgramOptions(dayCount: number): ProgramOption[] {
  if (dayCount <= 2) {
    return [
      {
        id: 'full-body-balanced',
        name: 'Full Body A/B',
        split: `${dayCount} buổi toàn thân luân phiên`,
        summary: 'Phủ các nhóm cơ chính mỗi buổi; lựa chọn ưu tiên khi chỉ có một hoặc hai ngày.',
        equipmentFit: 'Khớp thiết bị đã chọn',
        recommended: true,
      },
      {
        id: 'upper-lower',
        name: 'Upper / Lower',
        split: `${dayCount} buổi thân trên – thân dưới`,
        summary: 'Dễ hiểu nhưng mỗi nhóm chỉ được tập trực tiếp một lần nếu chỉ có hai ngày.',
        equipmentFit: 'Khớp thiết bị đã chọn',
      },
    ];
  }

  if (dayCount === 3) {
    return [
      { id: 'full-body-balanced', name: 'Full Body A/B/C', split: '3 buổi toàn thân', summary: 'Phân phối volume đều, mỗi nhóm cơ được kích thích nhiều lần.', equipmentFit: 'Khớp thiết bị đã chọn', recommended: true },
      { id: 'upper-lower-full', name: 'Upper / Lower / Full', split: 'Thân trên · thân dưới · toàn thân', summary: 'Hai buổi chuyên biệt và một buổi củng cố toàn thân.', equipmentFit: 'Khớp thiết bị đã chọn' },
      { id: 'ppl', name: 'Push / Pull / Legs', split: 'Đẩy · kéo · chân', summary: 'Rõ nhóm cơ nhưng với ba ngày, mỗi nhóm chỉ có một buổi chính; phù hợp người thích tập trung từng vùng.', equipmentFit: 'Khớp thiết bị đã chọn' },
    ];
  }

  if (dayCount === 4) {
    return [
      { id: 'upper-lower', name: 'Upper / Lower ×2', split: 'Upper · Lower · Upper · Lower', summary: 'Mỗi nhóm cơ chính khoảng hai lần/tuần, volume dễ kiểm soát.', equipmentFit: 'Khớp thiết bị đã chọn', recommended: true },
      { id: 'full-body-focus', name: 'Full Body luân phiên', split: '4 buổi toàn thân có trọng tâm', summary: 'Tần suất cao hơn, volume mỗi buổi thấp hơn.', equipmentFit: 'Khớp thiết bị đã chọn' },
      { id: 'ppl-full', name: 'PPL + Full Body', split: 'Push · Pull · Legs · Full', summary: 'Giữ ngày chuyên biệt và thêm một lần chạm toàn thân.', equipmentFit: 'Khớp thiết bị đã chọn' },
    ];
  }

  if (dayCount === 5) {
    return [
      { id: 'ul-ppl', name: 'Upper / Lower + PPL', split: 'Upper · Lower · Push · Pull · Legs', summary: 'Hybrid năm ngày, phần lớn nhóm cơ được phân phối hai lần/tuần.', equipmentFit: 'Khớp thiết bị đã chọn', recommended: true },
      { id: 'upper-lower-full', name: 'Upper / Lower + Full', split: 'Luân phiên Upper, Lower và Full Body', summary: 'Ít chia nhỏ hơn, linh hoạt khi tuần có ngày bận.', equipmentFit: 'Khớp thiết bị đã chọn' },
      { id: 'full-body-focus', name: 'Full Body tần suất cao', split: '5 buổi ngắn có trọng tâm', summary: 'Volume mỗi buổi thấp; cần quản lý hồi phục tốt.', equipmentFit: 'Khớp thiết bị đã chọn' },
    ];
  }

  return [
    {
      id: 'ppl-x2',
      name: 'Push / Pull / Legs ×2',
      split: 'Push · Pull · Legs lặp hai vòng',
      summary: 'Mỗi nhóm cơ khoảng hai lần/tuần; khối lượng tuần cao và đòi hỏi hồi phục tốt.',
      equipmentFit: 'Khớp thiết bị đã chọn',
      recommended: true,
    },
    {
      id: 'upper-lower-x3',
      name: 'Upper / Lower ×3',
      split: 'Upper · Lower luân phiên sáu ngày',
      summary: 'Tần suất ba lần/nhóm; volume mỗi buổi phải bảo thủ.',
      equipmentFit: 'Khớp thiết bị đã chọn',
    },
    { id: 'full-body-focus', name: 'Full Body xoay trọng tâm', split: '6 buổi toàn thân volume thấp', summary: 'Chỉ hợp khi kinh nghiệm và hồi phục cho phép.', equipmentFit: 'Khớp thiết bị đã chọn' },
  ];
}

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [draft, setDraft] = useState<OnboardingDraft>(initialDraft);
  const [completedProfile, setCompletedProfile] = useState<OnboardingProfile | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [cloudReady, setCloudReady] = useState(false);
  const completedProfileRef = useRef<OnboardingProfile | null>(null);
  const revisionRef = useRef(0);
  const [syncStatus, setSyncStatus] = useState<OnboardingContextValue['syncStatus']>('loading');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  useEffect(() => {
    completedProfileRef.current = completedProfile;
  }, [completedProfile]);

  useEffect(() => {
    let active = true;
    if (!user) return () => { active = false; };
    const accountKey = profileStorageKey(user.id);
    Promise.all([AsyncStorage.getItem(accountKey), AsyncStorage.getItem(LEGACY_PROFILE_STORAGE_KEY)])
      .then(async ([accountProfile, legacyProfile]) => {
        const storedProfile = accountProfile ?? legacyProfile;
        if (storedProfile) {
          const parsed = JSON.parse(storedProfile) as Partial<OnboardingProfile>;
          if (active) setCompletedProfile({
            ...parsed,
            focusMuscleGroups: parsed.focusMuscleGroups ?? [],
            focusVolumeStrategy: parsed.focusVolumeStrategy ?? 'redistribute',
          } as OnboardingProfile);
        }
        if (!accountProfile && legacyProfile) {
          await AsyncStorage.setItem(accountKey, legacyProfile);
          await AsyncStorage.removeItem(LEGACY_PROFILE_STORAGE_KEY);
        }
      })
      .catch(() => AsyncStorage.removeItem(accountKey))
      .finally(() => { if (active) setIsHydrated(true); });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!user || !isHydrated) return;
    let active = true;
    void apiRequest<{ onboardingProfile: unknown | null; onboardingRevision: number; updatedAt: string | null }>('/api/user-data')
      .then(async (snapshot) => {
        if (!active) return;
        revisionRef.current = snapshot.onboardingRevision;
        setLastSyncedAt(snapshot.updatedAt);
        if (snapshot.onboardingProfile) {
          const remote = snapshot.onboardingProfile as Partial<OnboardingProfile>;
          const normalized = { ...remote, focusMuscleGroups: remote.focusMuscleGroups ?? [], focusVolumeStrategy: remote.focusVolumeStrategy ?? 'redistribute' } as OnboardingProfile;
          setCompletedProfile(normalized);
          await AsyncStorage.setItem(profileStorageKey(user.id), JSON.stringify(normalized));
        } else if (completedProfileRef.current) {
          const saved = await apiRequest<{ onboardingRevision: number; updatedAt: string }>('/api/user-data', { method: 'PUT', body: JSON.stringify({ onboardingProfile: completedProfileRef.current, baseOnboardingRevision: revisionRef.current }) });
          revisionRef.current = saved.onboardingRevision;
          setLastSyncedAt(saved.updatedAt);
        }
        setSyncStatus('synced');
      })
      .catch((error) => setSyncStatus(error instanceof ApiError && error.status === 409 ? 'conflict' : 'offline'))
      .finally(() => { if (active) setCloudReady(true); });
    return () => { active = false; };
  }, [isHydrated, user]);

  useEffect(() => {
    if (!user || !isHydrated) return;
    const key = profileStorageKey(user.id);
    if (completedProfile) void AsyncStorage.setItem(key, JSON.stringify(completedProfile));
    else void AsyncStorage.removeItem(key);
  }, [completedProfile, isHydrated, user]);

  useEffect(() => {
    if (!user || !cloudReady) return;
    const timeout = setTimeout(() => {
      setSyncStatus('syncing');
      void apiRequest<{ onboardingRevision: number; updatedAt: string }>('/api/user-data', { method: 'PUT', body: JSON.stringify({ onboardingProfile: completedProfile, baseOnboardingRevision: revisionRef.current }) })
        .then((saved) => { revisionRef.current = saved.onboardingRevision; setLastSyncedAt(saved.updatedAt); setSyncStatus('synced'); })
        .catch((error) => setSyncStatus(error instanceof ApiError && error.status === 409 ? 'conflict' : 'offline'));
    }, 600);
    return () => clearTimeout(timeout);
  }, [cloudReady, completedProfile, user]);

  const value = useMemo<OnboardingContextValue>(
    () => ({
      draft,
      completedProfile,
      isHydrated,
      updateDraft: (patch) => setDraft((current) => ({ ...current, ...patch })),
      updateTrainingPreferences: (patch) => {
        if (!completedProfile) return;
        const nextProfile = { ...completedProfile, ...patch };
        setCompletedProfile(nextProfile);
      },
      completeOnboarding: () => {
        if (
          !draft.startingWeightKg ||
          !draft.goal ||
          !draft.goalPace ||
          !draft.age ||
          !draft.heightCm ||
          !draft.biologicalSex ||
          draft.equipmentIds.length === 0 ||
          draft.availableDays.length === 0 ||
          !draft.sessionDurationMinutes ||
          !draft.trainingLocation ||
          !draft.selectedProgramId
        ) {
          return false;
        }

        const profile: OnboardingProfile = {
          startingWeightKg: draft.startingWeightKg,
          goal: draft.goal,
          goalPace: draft.goalPace,
          age: draft.age,
          heightCm: draft.heightCm,
          biologicalSex: draft.biologicalSex,
          activityLevel: 'sedentary',
          plannedActivities: draft.plannedActivities,
          cardioPreference: draft.cardioPreference,
          equipmentIds: draft.equipmentIds,
          availableDays: draft.availableDays,
          sessionDurationMinutes: draft.sessionDurationMinutes,
          trainingLocation: draft.trainingLocation,
          selectedProgramId: draft.selectedProgramId,
          focusMuscleGroups: draft.focusMuscleGroups,
          focusVolumeStrategy: draft.focusVolumeStrategy,
          completedAt: new Date().toISOString(),
        };
        setCompletedProfile(profile);
        return true;
      },
      resetOnboarding: () => {
        setDraft(initialDraft);
        setCompletedProfile(null);
      },
      syncStatus,
      lastSyncedAt,
    }),
    [completedProfile, draft, isHydrated, lastSyncedAt, syncStatus],
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);

  if (!context) {
    throw new Error('useOnboarding must be used inside OnboardingProvider.');
  }

  return context;
}
