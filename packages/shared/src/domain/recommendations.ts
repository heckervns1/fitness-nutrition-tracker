import type {
  BiologicalSex,
  GoalPace,
  OnboardingProfile,
  TrainingGoal,
} from './onboarding';

const calorieAdjustments: Record<Exclude<TrainingGoal, 'muscle_gain'>, Record<GoalPace, number>> = {
  fat_loss: { slow: -250, moderate: -400, fast: -500 },
  maintenance: { slow: 0, moderate: 0, fast: 0 },
};

export type NutritionRecommendation = {
  restingCalories: number;
  baseDailyCalories: number;
  activityCaloriesPerDay: number;
  maintenanceCalories: number;
  targetCalories: number;
  calorieRange: [number, number];
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  proteinPerKg: number;
  calorieAdjustment: number;
  adaptiveCalorieAdjustment: number;
  baselineTargetCalories: number;
  referenceWeightKg: number;
  adjustmentWasLimited: boolean;
};

export function estimateRestingCalories(input: {
  weightKg: number;
  heightCm: number;
  age: number;
  biologicalSex: BiologicalSex;
}) {
  const sexConstant = input.biologicalSex === 'male' ? 5 : -161;
  return 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age + sexConstant;
}

export function getNutritionRecommendation(
  profile: Pick<
    OnboardingProfile,
    'startingWeightKg' | 'heightCm' | 'age' | 'biologicalSex' | 'goal' | 'goalPace'
  > & Partial<Pick<OnboardingProfile, 'plannedActivities'>>,
  options: { adaptiveCalorieAdjustment?: number; referenceWeightKg?: number } = {},
): NutritionRecommendation {
  const referenceWeightKg = options.referenceWeightKg ?? profile.startingWeightKg;
  const restingCalories = estimateRestingCalories({
    weightKg: referenceWeightKg,
    heightCm: profile.heightCm,
    age: profile.age,
    biologicalSex: profile.biologicalSex,
  });
  const baseDailyCalories = restingCalories * 1.2;
  const activityCaloriesPerDay = (profile.plannedActivities ?? []).reduce(
    (sum, activity) => sum + activity.hoursPerWeek * activity.caloriesPerHour / 7,
    0,
  );
  const maintenanceCalories = baseDailyCalories + activityCaloriesPerDay;
  const gainRates: Record<GoalPace, number> = { slow: 0.05, moderate: 0.1, fast: 0.15 };
  const rawTarget = profile.goal === 'muscle_gain'
    ? maintenanceCalories * (1 + gainRates[profile.goalPace])
    : maintenanceCalories + calorieAdjustments[profile.goal][profile.goalPace];
  const safetyFloor = Math.max(1200, restingCalories);
  const baselineTargetCalories = Math.round(Math.max(rawTarget, safetyFloor) / 10) * 10;
  const adaptiveCalorieAdjustment = options.adaptiveCalorieAdjustment ?? 0;
  const targetCalories = Math.round(Math.max(baselineTargetCalories + adaptiveCalorieAdjustment, safetyFloor) / 10) * 10;
  // Moc 1,6 g/kg la diem uoc tinh tu meta-regression, k phai tran cho moi nguoi.
  // Dung 1 khoang dem nho trong dai 1,4-2,0 g/kg cua ISSN; luc tham hut kcal thi uu tien giu co.
  const proteinPerKg = profile.goal === 'fat_loss' ? 2 : profile.goal === 'muscle_gain' ? 1.8 : 1.6;
  const proteinGrams = Math.round(referenceWeightKg * proteinPerKg);
  const fatGrams = Math.round((targetCalories * 0.25) / 9);
  const carbsGrams = Math.max(0, Math.round((targetCalories - proteinGrams * 4 - fatGrams * 9) / 4));

  return {
    restingCalories: Math.round(restingCalories),
    baseDailyCalories: Math.round(baseDailyCalories / 10) * 10,
    activityCaloriesPerDay: Math.round(activityCaloriesPerDay / 10) * 10,
    maintenanceCalories: Math.round(maintenanceCalories / 10) * 10,
    targetCalories,
    calorieRange: [Math.max(1200, targetCalories - 100), targetCalories + 100],
    proteinGrams,
    carbsGrams,
    fatGrams,
    proteinPerKg,
    calorieAdjustment: targetCalories - Math.round(maintenanceCalories / 10) * 10,
    adaptiveCalorieAdjustment: targetCalories - baselineTargetCalories,
    baselineTargetCalories,
    referenceWeightKg,
    adjustmentWasLimited: rawTarget < safetyFloor || targetCalories !== baselineTargetCalories + adaptiveCalorieAdjustment,
  };
}
