import { z } from 'zod';

import { onboardingProfileSchema } from '../domain/onboarding';

const isoDate = z.string().datetime();
const id = z.string().min(1).max(160);

const mealSchema = z.object({
  id,
  name: z.string().min(1).max(120),
  builtIn: z.boolean(),
  createdAt: isoDate,
});

const foodEntrySchema = z.object({
  id,
  name: z.string().min(1).max(200),
  mealId: id,
  quantityGrams: z.number().positive().max(100_000),
  calories: z.number().nonnegative().max(100_000),
  protein: z.number().nonnegative().max(10_000),
  carbs: z.number().nonnegative().max(10_000),
  fat: z.number().nonnegative().max(10_000),
  loggedAt: isoDate,
  source: z.enum(['demo_catalog', 'user_created', 'open_food_facts_barcode']),
  barcode: z.string().max(32).optional(),
  sourceUrl: z.url().max(2048).optional(),
  sourceLabel: z.string().max(120).optional(),
  quantityUnit: z.enum(['g', 'ml']).optional(),
});

const exercisePlanSchema = z.object({
  name: z.string().min(1).max(160),
  targetSets: z.number().int().min(1).max(10),
  repRange: z.string().min(1).max(40),
  restSeconds: z.number().int().min(0).max(900),
  primaryMuscles: z.array(z.string().min(1).max(80)).max(20),
});

const exerciseSetSchema = z.object({
  id,
  loadKg: z.number().nonnegative().max(2000),
  reps: z.number().int().positive().max(1000),
  durationSeconds: z.number().nonnegative().max(86_400).optional(),
  secondsPerRep: z.number().nonnegative().max(3600).optional(),
  completedAt: isoDate,
  isPersonalRecord: z.boolean(),
});

const sessionExerciseSchema = exercisePlanSchema.extend({
  id,
  sets: z.array(exerciseSetSchema).max(100),
});

const workoutSessionSchema = z.object({
  id,
  startedAt: isoDate,
  completedAt: isoDate.nullable(),
  plannedMinutes: z.number().positive().max(600),
  workoutName: z.string().max(160).optional(),
  scheduledWeekday: z.string().max(30).optional(),
  exercises: z.array(sessionExerciseSchema).max(100),
});

const weightEntrySchema = z.object({
  id,
  weightKg: z.number().min(30).max(300),
  recordedAt: isoDate,
  source: z.enum(['onboarding', 'manual']).optional(),
});

const adaptiveNutritionRecordSchema = z.object({
  evaluatedAt: isoDate,
  weekStart: isoDate,
  previousAverageKg: z.number().positive(),
  currentAverageKg: z.number().positive(),
  weeklyChangeKg: z.number(),
  weeklyChangePercent: z.number(),
  targetRangePercent: z.tuple([z.number(), z.number()]),
  loggedFoodDays: z.number().int().min(0).max(7),
  averageLoggedCalories: z.number().nonnegative(),
  targetCaloriesBefore: z.number().positive(),
  targetCaloriesAfter: z.number().positive(),
  calorieDelta: z.number().min(-300).max(300),
  status: z.enum(['on_target', 'adjusted', 'safety_hold']),
  reason: z.string().min(1).max(500),
});

const adaptiveNutritionSchema = z.object({
  enabled: z.boolean(),
  calorieAdjustment: z.number().min(-300).max(300),
  lastEvaluatedWeekStart: isoDate.nullable(),
  history: z.array(adaptiveNutritionRecordSchema).max(52),
});

const weeklyCheckinSchema = z.object({
  id,
  weekStart: isoDate,
  submittedAt: isoDate,
  sleepQuality: z.number().int().min(1).max(5),
  fatigue: z.number().int().min(1).max(5),
  soreness: z.number().int().min(0).max(5),
  unusualPain: z.boolean(),
  nutritionAdherencePercent: z.number().int().min(0).max(100),
  note: z.string().max(500).optional(),
  status: z.enum(['ready', 'manage_fatigue', 'safety_hold']),
  headline: z.string().min(1).max(160),
  message: z.string().min(1).max(500),
});

export const fitnessDataSnapshotSchema = z.object({
  meals: z.array(mealSchema).max(100),
  foodEntries: z.array(foodEntrySchema).max(50_000),
  workoutSessions: z.array(workoutSessionSchema).max(10_000),
  weightEntries: z.array(weightEntrySchema).max(20_000),
  workoutExerciseOverrides: z.record(z.string().max(300), exercisePlanSchema),
  adaptiveNutrition: adaptiveNutritionSchema.optional(),
  weeklyCheckins: z.array(weeklyCheckinSchema).max(104).optional(),
  // Id da xoa tren thiet bi nay. Can de lan merge sau xung dot k "hoi sinh" ban ghi da xoa.
  deletedIds: z.array(z.string().min(1).max(480)).max(5_000).optional(),
});

export type FitnessDataSnapshot = z.infer<typeof fitnessDataSnapshotSchema>;

export const userDataUpdateSchema = z
  .object({
    onboardingProfile: onboardingProfileSchema.nullable().optional(),
    fitnessData: fitnessDataSnapshotSchema.nullable().optional(),
    baseOnboardingRevision: z.number().int().nonnegative().optional(),
    baseFitnessRevision: z.number().int().nonnegative().optional(),
  })
  .refine((value) => 'onboardingProfile' in value || 'fitnessData' in value, {
    message: 'Cần ít nhất một vùng dữ liệu để đồng bộ.',
  })
  .superRefine((value, context) => {
    if ('onboardingProfile' in value && value.baseOnboardingRevision === undefined) {
      context.addIssue({ code: 'custom', path: ['baseOnboardingRevision'], message: 'Thiếu revision hồ sơ.' });
    }
    if ('fitnessData' in value && value.baseFitnessRevision === undefined) {
      context.addIssue({ code: 'custom', path: ['baseFitnessRevision'], message: 'Thiếu revision dữ liệu tập luyện.' });
    }
  });

export type UserDataUpdate = z.infer<typeof userDataUpdateSchema>;

export type UserDataSnapshotDto = {
  onboardingProfile: unknown | null;
  fitnessData: unknown | null;
  updatedAt: string | null;
  onboardingRevision: number;
  fitnessRevision: number;
};
