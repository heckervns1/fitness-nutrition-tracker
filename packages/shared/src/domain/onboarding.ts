import { z } from 'zod';

export const trainingGoalSchema = z.enum(['fat_loss', 'muscle_gain', 'maintenance']);
export const goalPaceSchema = z.enum(['slow', 'moderate', 'fast']);
export const biologicalSexSchema = z.enum(['female', 'male']);
export const activityLevelSchema = z.enum(['sedentary', 'light', 'moderate', 'very_active']);
export const cardioPreferenceSchema = z.enum(['none', 'walking', 'running', 'cycling', 'mixed']);
export const equipmentIdSchema = z.enum([
  'bodyweight', 'mat', 'resistance_band', 'pull_up_bar', 'dumbbell', 'barbell',
  'squat_rack', 'adjustable_bench', 'cable_station', 'lat_pulldown', 'seated_row',
  'chest_press', 'shoulder_press', 'leg_press', 'leg_extension', 'leg_curl',
  'calf_raise', 'treadmill', 'stationary_bike', 'elliptical',
]);
export const weekdaySchema = z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
export const sessionDurationSchema = z.union([z.literal(30), z.literal(60), z.literal(90)]);
export const trainingLocationSchema = z.enum(['home', 'small_gym', 'full_gym']);
export const trainingMuscleGroupSchema = z.enum([
  'chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves', 'core',
]);
export const focusVolumeStrategySchema = z.enum(['redistribute', 'extend']);
export const plannedActivitySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  hoursPerWeek: z.number().positive().max(100),
  caloriesPerHour: z.number().positive().max(3000),
  source: z.enum(['preset', 'custom']),
});

export const onboardingProfileSchema = z.object({
  startingWeightKg: z.number().min(30).max(300),
  goal: trainingGoalSchema,
  goalPace: goalPaceSchema,
  age: z.number().int().min(18).max(80),
  heightCm: z.number().min(130).max(230),
  biologicalSex: biologicalSexSchema,
  activityLevel: activityLevelSchema,
  plannedActivities: z.array(plannedActivitySchema).default([]),
  cardioPreference: cardioPreferenceSchema,
  equipmentIds: z.array(equipmentIdSchema).min(1),
  availableDays: z.array(weekdaySchema).min(1).max(6),
  sessionDurationMinutes: sessionDurationSchema,
  trainingLocation: trainingLocationSchema,
  selectedProgramId: z.string().min(1),
  focusMuscleGroups: z.array(trainingMuscleGroupSchema).max(2).default([]),
  focusVolumeStrategy: focusVolumeStrategySchema.default('redistribute'),
  completedAt: z.string().datetime(),
  // Lan sua gan nhat; dung de chon ban moi hon khi 2 thiet bi cung sua ho so.
  updatedAt: z.string().datetime().optional(),
});

export type TrainingGoal = z.infer<typeof trainingGoalSchema>;
export type GoalPace = z.infer<typeof goalPaceSchema>;
export type BiologicalSex = z.infer<typeof biologicalSexSchema>;
export type ActivityLevel = z.infer<typeof activityLevelSchema>;
export type CardioPreference = z.infer<typeof cardioPreferenceSchema>;
export type EquipmentId = z.infer<typeof equipmentIdSchema>;
export type Weekday = z.infer<typeof weekdaySchema>;
export type SessionDuration = z.infer<typeof sessionDurationSchema>;
export type TrainingLocation = z.infer<typeof trainingLocationSchema>;
export type TrainingMuscleGroup = z.infer<typeof trainingMuscleGroupSchema>;
export type FocusVolumeStrategy = z.infer<typeof focusVolumeStrategySchema>;
export type PlannedActivity = z.infer<typeof plannedActivitySchema>;
export type OnboardingProfile = z.infer<typeof onboardingProfileSchema>;
