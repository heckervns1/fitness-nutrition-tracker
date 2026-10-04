import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  appendTombstones,
  DEFAULT_ADAPTIVE_NUTRITION_STATE,
  mergeFitnessSnapshots,
  overrideTombstone,
  evaluateAdaptiveNutrition,
  evaluateWeeklyCheckin,
  getLatestReliableWeightKg,
  getNutritionRecommendation,
  startOfLocalWeek,
  type AdaptiveNutritionEvaluation,
  type AdaptiveNutritionState,
  type NutritionRecommendation,
} from '@fittrack/shared';
import { createContext, type ReactNode, type SetStateAction, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { useAuth } from '@/features/auth/auth-context';
import { useOnboarding } from '@/features/onboarding/onboarding-context';
import { type SyncStatus, useSnapshotSync } from '@/features/sync/use-snapshot-sync';
import { substituteUnstartedExercise } from '@/features/training/session-substitution';

const LEGACY_DATA_STORAGE_KEY = 'fittrack:local-data:v2';
const dataStorageKey = (userId: string) => `fittrack:user:${userId}:fitness-data:v3`;
const syncMetaKey = (userId: string) => `fittrack:user:${userId}:fitness-sync-meta:v1`;

export type Meal = { id: string; name: string; builtIn: boolean; createdAt: string };
export type FoodEntry = {
  id: string; name: string; mealId: string; quantityGrams: number; calories: number;
  protein: number; carbs: number; fat: number; loggedAt: string;
  source: 'demo_catalog' | 'user_created' | 'open_food_facts_barcode';
  barcode?: string; sourceUrl?: string; sourceLabel?: string; quantityUnit?: 'g' | 'ml';
};
export type ExercisePlan = { name: string; targetSets: number; repRange: string; restSeconds: number; primaryMuscles: string[] };
export type ExerciseSet = { id: string; loadKg: number; reps: number; durationSeconds?: number; secondsPerRep?: number; completedAt: string; isPersonalRecord: boolean };
export type SessionExercise = ExercisePlan & { id: string; sets: ExerciseSet[] };
export type WorkoutSession = { id: string; startedAt: string; completedAt: string | null; plannedMinutes: number; workoutName?: string; scheduledWeekday?: string; exercises: SessionExercise[] };
export type WeightEntry = { id: string; weightKg: number; recordedAt: string; source?: 'onboarding' | 'manual' };
export type WeeklyCheckin = {
  id: string;
  weekStart: string;
  submittedAt: string;
  sleepQuality: number;
  fatigue: number;
  soreness: number;
  unusualPain: boolean;
  nutritionAdherencePercent: number;
  note?: string;
  status: 'ready' | 'manage_fatigue' | 'safety_hold';
  headline: string;
  message: string;
};
export type NewWeeklyCheckin = Pick<WeeklyCheckin, 'sleepQuality' | 'fatigue' | 'soreness' | 'unusualPain' | 'nutritionAdherencePercent' | 'note'>;

type PersistedData = {
  meals: Meal[];
  foodEntries: FoodEntry[];
  workoutSessions: WorkoutSession[];
  weightEntries: WeightEntry[];
  workoutExerciseOverrides: Record<string, ExercisePlan>;
  adaptiveNutrition: AdaptiveNutritionState;
  weeklyCheckins: WeeklyCheckin[];
  deletedIds: string[];
};
type NewFoodEntry = Omit<FoodEntry, 'id' | 'loggedAt'>;
type FitnessDataContextValue = PersistedData & {
  isHydrated: boolean;
  addMeal: (name: string) => string | null;
  addFoodEntry: (entry: NewFoodEntry) => void;
  removeFoodEntry: (id: string) => void;
  startWorkout: (exercises: ExercisePlan[], plannedMinutes: number, workoutName?: string, scheduledWeekday?: string) => void;
  setWorkoutExerciseOverride: (key: string, replacement: ExercisePlan) => void;
  clearWorkoutExerciseOverride: (key: string) => void;
  substituteExercise: (exerciseId: string, replacement: ExercisePlan) => void;
  addExerciseSet: (exerciseId: string, loadKg: number, reps: number, durationSeconds: number) => void;
  removeLastExerciseSet: (exerciseId: string) => void;
  finishWorkout: () => void;
  discardWorkout: () => void;
  addWeightEntry: (weightKg: number) => void;
  addInitialWeight: (weightKg: number) => void;
  nutritionRecommendation: NutritionRecommendation | null;
  adaptiveNutritionEvaluation: AdaptiveNutritionEvaluation | null;
  setAdaptiveNutritionEnabled: (enabled: boolean) => void;
  saveWeeklyCheckin: (checkin: NewWeeklyCheckin) => WeeklyCheckin;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
};

const now = new Date().toISOString();
const initialData: PersistedData = {
  meals: [
    { id: 'breakfast', name: 'Bữa sáng', builtIn: true, createdAt: now },
    { id: 'lunch', name: 'Bữa trưa', builtIn: true, createdAt: now },
    { id: 'dinner', name: 'Bữa tối', builtIn: true, createdAt: now },
  ],
  foodEntries: [], workoutSessions: [], weightEntries: [], workoutExerciseOverrides: {},
  adaptiveNutrition: DEFAULT_ADAPTIVE_NUTRITION_STATE,
  weeklyCheckins: [],
  deletedIds: [],
};

function isEmptyData(value: PersistedData) {
  return value.foodEntries.length === 0 && value.workoutSessions.length === 0 && value.weightEntries.length === 0
    && value.weeklyCheckins.length === 0 && Object.keys(value.workoutExerciseOverrides).length === 0
    && value.meals.every((meal) => meal.builtIn) && value.adaptiveNutrition.history.length === 0;
}

function normalizePersistedData(value: unknown): PersistedData {
  if (!value || typeof value !== 'object') return initialData;
  const parsed = value as Partial<PersistedData>;
  return {
    meals: Array.isArray(parsed.meals) ? parsed.meals : initialData.meals,
    foodEntries: Array.isArray(parsed.foodEntries) ? parsed.foodEntries : [],
    workoutSessions: Array.isArray(parsed.workoutSessions) ? parsed.workoutSessions.map((session) => session.completedAt ? session : ({
      ...session,
      exercises: Array.isArray(session.exercises) ? session.exercises.map((exercise) => ({
        ...exercise,
        targetSets: Math.min(4, Math.max(2, exercise.targetSets)),
        restSeconds: migratedRestSeconds(exercise),
        sets: Array.isArray(exercise.sets) ? exercise.sets : [],
      })) : [],
    })) : [],
    weightEntries: Array.isArray(parsed.weightEntries) ? parsed.weightEntries : [],
    workoutExerciseOverrides: parsed.workoutExerciseOverrides && typeof parsed.workoutExerciseOverrides === 'object' ? parsed.workoutExerciseOverrides : {},
    adaptiveNutrition: parsed.adaptiveNutrition && typeof parsed.adaptiveNutrition === 'object'
      ? {
          enabled: parsed.adaptiveNutrition.enabled !== false,
          calorieAdjustment: Number.isFinite(parsed.adaptiveNutrition.calorieAdjustment) ? parsed.adaptiveNutrition.calorieAdjustment : 0,
          lastEvaluatedWeekStart: typeof parsed.adaptiveNutrition.lastEvaluatedWeekStart === 'string' ? parsed.adaptiveNutrition.lastEvaluatedWeekStart : null,
          history: Array.isArray(parsed.adaptiveNutrition.history) ? parsed.adaptiveNutrition.history.slice(-52) : [],
        }
      : DEFAULT_ADAPTIVE_NUTRITION_STATE,
    weeklyCheckins: Array.isArray(parsed.weeklyCheckins) ? parsed.weeklyCheckins.slice(-104) : [],
    deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds.filter((id): id is string => typeof id === 'string').slice(-2_000) : [],
  };
}
const FitnessDataContext = createContext<FitnessDataContextValue | null>(null);
function createId(prefix: string) { return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; }
const heavyCompoundNames = new Set(['Back Squat', 'Romanian Deadlift', 'Bench Press', 'Barbell Overhead Press', 'Pull-up / Assisted Pull-up']);
function migratedRestSeconds(exercise: ExercisePlan) {
  if (heavyCompoundNames.has(exercise.name)) return 120;
  if (/Fly|Raise|Curl|Extension|Triceps|Pallof|Dead Bug|Close-grip/.test(exercise.name)) return 60;
  if (exercise.primaryMuscles.length > 1 || exercise.restSeconds >= 90) return 90;
  return Math.max(45, Math.min(60, exercise.restSeconds));
}

export function FitnessDataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { completedProfile } = useOnboarding();
  const [data, setRawData] = useState<PersistedData>(initialData);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user) return () => { active = false; };
    const accountKey = dataStorageKey(user.id);
    Promise.all([AsyncStorage.getItem(accountKey), AsyncStorage.getItem(LEGACY_DATA_STORAGE_KEY)])
      .then(async ([accountData, legacyData]) => {
        const stored = accountData ?? legacyData;
        if (stored && active) setRawData(normalizePersistedData(JSON.parse(stored) as unknown));
        if (!accountData && legacyData) {
          await AsyncStorage.setItem(accountKey, legacyData);
          await AsyncStorage.removeItem(LEGACY_DATA_STORAGE_KEY);
        }
      })
      // K xoa du lieu khi doc loi: thu lai o lan mo sau tot hon la mat het nhat ky.
      .catch(() => undefined)
      .finally(() => { if (active) setIsHydrated(true); });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!user || !isHydrated) return;
    void AsyncStorage.setItem(dataStorageKey(user.id), JSON.stringify(data));
  }, [data, isHydrated, user]);

  const sync = useSnapshotSync<PersistedData>({
    userId: user?.id ?? null,
    enabled: isHydrated,
    field: 'fitnessData',
    metaKey: user ? syncMetaKey(user.id) : null,
    value: data,
    isEmpty: isEmptyData,
    normalizeRemote: normalizePersistedData,
    merge: (local, remote) => mergeFitnessSnapshots(local, remote),
    applyRemote: setRawData,
  });
  const { markDirty } = sync;
  // Moi thay doi do nguoi dung tao ra di qua day de duoc danh dau can dong bo.
  const setData = useCallback((update: SetStateAction<PersistedData>) => {
    setRawData(update);
    markDirty();
  }, [markDirty]);

  useEffect(() => {
    if (!isHydrated || !completedProfile) return;
    const completedAt = new Date(completedProfile.completedAt).getTime();
    const onboardingEntries = data.weightEntries.filter((entry) => entry.source === 'onboarding');
    const onboardingEntry = onboardingEntries[0];
    const isLegacyDuplicate = (entry: WeightEntry) => entry.source === undefined && entry.weightKg === completedProfile.startingWeightKg
      && new Date(entry.recordedAt).toDateString() === new Date(completedProfile.completedAt).toDateString();
    if (onboardingEntries.length === 1 && !data.weightEntries.some(isLegacyDuplicate)) return;
    const migration = setTimeout(() => setData((current) => ({
        ...current,
        weightEntries: [
          onboardingEntry ?? { id: createId('weight'), weightKg: completedProfile.startingWeightKg, recordedAt: completedProfile.completedAt, source: 'onboarding' },
          ...current.weightEntries.filter((entry) => entry.source !== 'onboarding' && !isLegacyDuplicate(entry) && (entry.source === 'manual' || Math.abs(new Date(entry.recordedAt).getTime() - completedAt) > 60_000)),
        ],
      })), 0);
    return () => clearTimeout(migration);
  }, [completedProfile, data.weightEntries, isHydrated, setData]);

  const latestReliableWeightKg = useMemo(
    () => getLatestReliableWeightKg(data.weightEntries),
    [data.weightEntries],
  );
  const baselineRecommendation = useMemo(
    () => completedProfile
      ? getNutritionRecommendation(completedProfile, { referenceWeightKg: latestReliableWeightKg ?? completedProfile.startingWeightKg })
      : null,
    [completedProfile, latestReliableWeightKg],
  );
  const adaptiveNutritionEvaluation = useMemo(() => {
    if (!completedProfile || !baselineRecommendation) return null;
    return evaluateAdaptiveNutrition({
      state: data.adaptiveNutrition,
      goal: completedProfile.goal,
      pace: completedProfile.goalPace,
      weightEntries: data.weightEntries,
      calorieLogs: data.foodEntries,
      baselineTargetCalories: baselineRecommendation.baselineTargetCalories,
      maintenanceCalories: baselineRecommendation.maintenanceCalories,
      restingCalories: baselineRecommendation.restingCalories,
    });
  }, [baselineRecommendation, completedProfile, data.adaptiveNutrition, data.foodEntries, data.weightEntries]);
  const nutritionRecommendation = useMemo(() => {
    if (!completedProfile) return null;
    return getNutritionRecommendation(completedProfile, {
      adaptiveCalorieAdjustment: data.adaptiveNutrition.enabled ? data.adaptiveNutrition.calorieAdjustment : 0,
      referenceWeightKg: latestReliableWeightKg ?? completedProfile.startingWeightKg,
    });
  }, [completedProfile, data.adaptiveNutrition.calorieAdjustment, data.adaptiveNutrition.enabled, latestReliableWeightKg]);

  useEffect(() => {
    if (!adaptiveNutritionEvaluation?.shouldPersist) return;
    // Day cap nhat sang tick ke tiep de effect chi dieu phoi, k tao render long nhau ngay trong effect.
    const update = setTimeout(() => setData((current) => current.adaptiveNutrition.lastEvaluatedWeekStart === adaptiveNutritionEvaluation.nextState.lastEvaluatedWeekStart
      ? current
      : { ...current, adaptiveNutrition: adaptiveNutritionEvaluation.nextState }), 0);
    return () => clearTimeout(update);
  }, [adaptiveNutritionEvaluation, setData]);

  const value = useMemo<FitnessDataContextValue>(() => ({
    ...data, isHydrated, nutritionRecommendation, adaptiveNutritionEvaluation, syncStatus: sync.status, lastSyncedAt: sync.lastSyncedAt,
    addMeal: (name) => {
      const clean = name.trim(); if (!clean) return null;
      const id = createId('meal');
      setData((current) => ({ ...current, meals: [...current.meals, { id, name: clean, builtIn: false, createdAt: new Date().toISOString() }] }));
      return id;
    },
    addFoodEntry: (entry) => setData((current) => ({ ...current, foodEntries: [...current.foodEntries, { ...entry, id: createId('food'), loggedAt: new Date().toISOString() }] })),
    removeFoodEntry: (id) => setData((current) => ({ ...current, foodEntries: current.foodEntries.filter((entry) => entry.id !== id), deletedIds: appendTombstones(current.deletedIds, [id]) })),
    startWorkout: (exercises, plannedMinutes, workoutName, scheduledWeekday) => setData((current) => {
      if (current.workoutSessions.some((session) => !session.completedAt)) return current;
      return { ...current, workoutSessions: [{ id: createId('workout'), startedAt: new Date().toISOString(), completedAt: null, plannedMinutes, workoutName, scheduledWeekday, exercises: exercises.map((exercise) => ({ ...exercise, id: createId('exercise'), sets: [] })) }, ...current.workoutSessions] };
    }),
    setWorkoutExerciseOverride: (key, replacement) => setData((current) => ({
      ...current,
      workoutExerciseOverrides: { ...current.workoutExerciseOverrides, [key]: replacement },
    })),
    clearWorkoutExerciseOverride: (key) => setData((current) => {
      const workoutExerciseOverrides = { ...current.workoutExerciseOverrides };
      delete workoutExerciseOverrides[key];
      return { ...current, workoutExerciseOverrides, deletedIds: appendTombstones(current.deletedIds, [overrideTombstone(key)]) };
    }),
    substituteExercise: (exerciseId, replacement) => setData((current) => ({
      ...current,
      workoutSessions: current.workoutSessions.map((session) => {
        if (session.completedAt) return session;
        return {
          ...session,
          exercises: substituteUnstartedExercise(session.exercises, exerciseId, replacement),
        };
      }),
    })),
    addExerciseSet: (exerciseId, loadKg, reps, durationSeconds) => setData((current) => {
      const active = current.workoutSessions.find((session) => !session.completedAt);
      const exercise = active?.exercises.find((item) => item.id === exerciseId);
      if (!exercise) return current;
      const priorSets = current.workoutSessions.filter((session) => Boolean(session.completedAt)).flatMap((session) => session.exercises.filter((item) => item.name === exercise.name).flatMap((item) => item.sets));
      const previousBest = priorSets.reduce((best, set) => Math.max(best, set.loadKg * (1 + set.reps / 30)), 0);
      const estimatedOneRepMax = loadKg * (1 + reps / 30);
      const isPersonalRecord = previousBest > 0 && estimatedOneRepMax > previousBest + 0.01;
      return { ...current, workoutSessions: current.workoutSessions.map((session) => session.completedAt ? session : { ...session, exercises: session.exercises.map((item) => item.id !== exerciseId ? item : { ...item, sets: [...item.sets, { id: createId('set'), loadKg, reps, durationSeconds, secondsPerRep: durationSeconds / reps, completedAt: new Date().toISOString(), isPersonalRecord }] }) }) };
    }),
    removeLastExerciseSet: (exerciseId) => setData((current) => ({
      ...current,
      workoutSessions: current.workoutSessions.map((session) => session.completedAt ? session : {
        ...session,
        exercises: session.exercises.map((item) => item.id !== exerciseId ? item : { ...item, sets: item.sets.slice(0, -1) }),
      }),
    })),
    discardWorkout: () => setData((current) => {
      const active = current.workoutSessions.find((session) => !session.completedAt);
      if (!active) return current;
      return { ...current, workoutSessions: current.workoutSessions.filter((session) => session.id !== active.id), deletedIds: appendTombstones(current.deletedIds, [active.id]) };
    }),
    finishWorkout: () => setData((current) => {
      const active = current.workoutSessions.find((session) => !session.completedAt);
      if (!active || active.exercises.every((exercise) => exercise.sets.length === 0)) return current;
      return { ...current, workoutSessions: current.workoutSessions.map((session) => session.completedAt ? session : { ...session, completedAt: new Date().toISOString() }) };
    }),
    addWeightEntry: (weightKg) => setData((current) => ({ ...current, weightEntries: [{ id: createId('weight'), weightKg, recordedAt: new Date().toISOString(), source: 'manual' }, ...current.weightEntries] })),
    addInitialWeight: (weightKg) => setData((current) => ({ ...current, weightEntries: [{ id: createId('weight'), weightKg, recordedAt: new Date().toISOString(), source: 'onboarding' }, ...current.weightEntries.filter((entry) => entry.source !== 'onboarding')] })),
    setAdaptiveNutritionEnabled: (enabled) => setData((current) => ({
      ...current,
      adaptiveNutrition: {
        ...current.adaptiveNutrition,
        enabled,
        calorieAdjustment: enabled ? current.adaptiveNutrition.calorieAdjustment : 0,
      },
    })),
    saveWeeklyCheckin: (checkin) => {
      const evaluation = evaluateWeeklyCheckin(checkin);
      const weekStart = startOfLocalWeek();
      const saved: WeeklyCheckin = {
        ...checkin,
        note: checkin.note?.trim() || undefined,
        ...evaluation,
        id: createId('weekly-checkin'),
        weekStart,
        submittedAt: new Date().toISOString(),
      };
      setData((current) => ({
        ...current,
        weeklyCheckins: [
          ...current.weeklyCheckins.filter((item) => item.weekStart !== weekStart),
          saved,
        ].slice(-104),
      }));
      return saved;
    },
  }), [adaptiveNutritionEvaluation, data, isHydrated, nutritionRecommendation, setData, sync.lastSyncedAt, sync.status]);

  return <FitnessDataContext.Provider value={value}>{children}</FitnessDataContext.Provider>;
}

export function useFitnessData() {
  const context = useContext(FitnessDataContext);
  if (!context) throw new Error('useFitnessData must be used inside FitnessDataProvider.');
  return context;
}
