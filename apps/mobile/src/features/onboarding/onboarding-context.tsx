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
import { onboardingProfileSchema, pickNewerProfile } from '@fittrack/shared';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { useAuth } from '@/features/auth/auth-context';
import { type SyncStatus, useSnapshotSync } from '@/features/sync/use-snapshot-sync';

const LEGACY_PROFILE_STORAGE_KEY = 'fittrack:onboarding-profile:v2';
const profileStorageKey = (userId: string) => `fittrack:user:${userId}:onboarding-profile:v3`;
const syncMetaKey = (userId: string) => `fittrack:user:${userId}:onboarding-sync-meta:v1`;

function normalizeProfile(raw: unknown): OnboardingProfile | null {
  if (!raw || typeof raw !== 'object') return null;
  const parsed = raw as Partial<OnboardingProfile>;
  return {
    ...parsed,
    focusMuscleGroups: parsed.focusMuscleGroups ?? [],
    focusVolumeStrategy: parsed.focusVolumeStrategy ?? 'redistribute',
  } as OnboardingProfile;
}

export const PROFILE_LIMITS = { minAge: 18, maxAge: 80, minHeightCm: 130, maxHeightCm: 230, minWeightKg: 30, maxWeightKg: 300 } as const;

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
  isEditing: boolean;
  startEditing: () => void;
  cancelEditing: () => void;
  syncStatus: SyncStatus;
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
  const [completedProfile, setRawProfile] = useState<OnboardingProfile | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user) return () => { active = false; };
    const accountKey = profileStorageKey(user.id);
    Promise.all([AsyncStorage.getItem(accountKey), AsyncStorage.getItem(LEGACY_PROFILE_STORAGE_KEY)])
      .then(async ([accountProfile, legacyProfile]) => {
        const storedProfile = accountProfile ?? legacyProfile;
        if (storedProfile && active) setRawProfile(normalizeProfile(JSON.parse(storedProfile) as unknown));
        if (!accountProfile && legacyProfile) {
          await AsyncStorage.setItem(accountKey, legacyProfile);
          await AsyncStorage.removeItem(LEGACY_PROFILE_STORAGE_KEY);
        }
      })
      .catch(() => undefined)
      .finally(() => { if (active) setIsHydrated(true); });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!user || !isHydrated) return;
    const key = profileStorageKey(user.id);
    if (completedProfile) void AsyncStorage.setItem(key, JSON.stringify(completedProfile));
    else void AsyncStorage.removeItem(key);
  }, [completedProfile, isHydrated, user]);

  const sync = useSnapshotSync<OnboardingProfile | null>({
    userId: user?.id ?? null,
    enabled: isHydrated,
    field: 'onboardingProfile',
    metaKey: user ? syncMetaKey(user.id) : null,
    value: completedProfile,
    isEmpty: (profile) => profile === null,
    normalizeRemote: normalizeProfile,
    merge: pickNewerProfile,
    applyRemote: setRawProfile,
  });
  const { markDirty } = sync;
  const saveProfile = useCallback((profile: OnboardingProfile) => {
    setRawProfile(profile);
    markDirty();
  }, [markDirty]);

  const value = useMemo<OnboardingContextValue>(
    () => ({
      draft,
      completedProfile,
      isHydrated,
      updateDraft: (patch) => setDraft((current) => ({ ...current, ...patch })),
      updateTrainingPreferences: (patch) => {
        if (!completedProfile) return;
        saveProfile({ ...completedProfile, ...patch, updatedAt: new Date().toISOString() });
      },
      isEditing,
      startEditing: () => {
        if (!completedProfile) return;
        setDraft({
          startingWeightKg: completedProfile.startingWeightKg,
          goal: completedProfile.goal,
          goalPace: completedProfile.goalPace,
          age: completedProfile.age,
          heightCm: completedProfile.heightCm,
          biologicalSex: completedProfile.biologicalSex,
          activityLevel: completedProfile.activityLevel,
          plannedActivities: completedProfile.plannedActivities ?? [],
          cardioPreference: completedProfile.cardioPreference,
          equipmentIds: completedProfile.equipmentIds,
          availableDays: completedProfile.availableDays,
          sessionDurationMinutes: completedProfile.sessionDurationMinutes,
          trainingLocation: completedProfile.trainingLocation,
          selectedProgramId: completedProfile.selectedProgramId,
          focusMuscleGroups: completedProfile.focusMuscleGroups ?? [],
          focusVolumeStrategy: completedProfile.focusVolumeStrategy ?? 'redistribute',
        });
        setIsEditing(true);
      },
      cancelEditing: () => setIsEditing(false),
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

        const now = new Date().toISOString();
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
          // Sua ho so giu ngay bat dau de lich su can nang/tien do k bi an di.
          completedAt: isEditing && completedProfile ? completedProfile.completedAt : now,
          updatedAt: now,
        };
        // Server se tu choi ho so ngoai gioi han schema; chan tu day de k ket o trang thai k dong bo dc.
        if (!onboardingProfileSchema.safeParse(profile).success) return false;
        saveProfile(profile);
        setIsEditing(false);
        return true;
      },
      syncStatus: sync.status,
      lastSyncedAt: sync.lastSyncedAt,
    }),
    [completedProfile, draft, isEditing, isHydrated, saveProfile, sync.lastSyncedAt, sync.status],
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
