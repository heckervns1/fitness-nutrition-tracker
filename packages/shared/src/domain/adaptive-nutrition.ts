import type { GoalPace, TrainingGoal } from './onboarding';

export type WeightMeasurement = { weightKg: number; recordedAt: string };
export type CalorieLog = { calories: number; loggedAt: string };

export type WeeklyWeightSummary = {
  weekStart: string;
  averageKg: number;
  measurementCount: number;
  distinctDays: number;
  isComplete: boolean;
};

export type AdaptiveNutritionStatus =
  | 'disabled'
  | 'insufficient_data'
  | 'already_evaluated'
  | 'poor_adherence'
  | 'on_target'
  | 'adjusted'
  | 'safety_hold';

export type AdaptiveNutritionRecord = {
  evaluatedAt: string;
  weekStart: string;
  previousAverageKg: number;
  currentAverageKg: number;
  weeklyChangeKg: number;
  weeklyChangePercent: number;
  targetRangePercent: [number, number];
  loggedFoodDays: number;
  averageLoggedCalories: number;
  targetCaloriesBefore: number;
  targetCaloriesAfter: number;
  calorieDelta: number;
  status: Extract<AdaptiveNutritionStatus, 'on_target' | 'adjusted' | 'safety_hold'>;
  reason: string;
};

export type AdaptiveNutritionState = {
  enabled: boolean;
  calorieAdjustment: number;
  lastEvaluatedWeekStart: string | null;
  history: AdaptiveNutritionRecord[];
};

export type AdaptiveNutritionEvaluation = {
  status: AdaptiveNutritionStatus;
  message: string;
  nextState: AdaptiveNutritionState;
  shouldPersist: boolean;
  latestReliableWeightKg: number | null;
  previousWeek: WeeklyWeightSummary | null;
  currentWeek: WeeklyWeightSummary | null;
  targetRangePercent: [number, number];
  weeklyChangePercent: number | null;
  loggedFoodDays: number;
};

export const DEFAULT_ADAPTIVE_NUTRITION_STATE: AdaptiveNutritionState = {
  enabled: true,
  calorieAdjustment: 0,
  lastEvaluatedWeekStart: null,
  history: [],
};

const DAY_MS = 86_400_000;
const MIN_WEIGHT_DAYS = 4;
const MIN_FOOD_DAYS = 5;
const MAX_ADHERENCE_DRIFT = 0.15;
const MAX_TOTAL_ADJUSTMENT = 300;

function dayStart(value: Date) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function mondayStart(value: Date) {
  const date = dayStart(value);
  const weekday = date.getDay() || 7;
  date.setDate(date.getDate() - weekday + 1);
  return date;
}

function localDayKey(value: Date) {
  return `${value.getFullYear()}-${value.getMonth() + 1}-${value.getDate()}`;
}

function mean(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function getWeeklyWeightSummaries(
  entries: WeightMeasurement[],
  now = new Date(),
): WeeklyWeightSummary[] {
  const weeks = new Map<number, Map<string, number[]>>();
  for (const entry of entries) {
    const recordedAt = new Date(entry.recordedAt);
    if (!Number.isFinite(recordedAt.getTime()) || !Number.isFinite(entry.weightKg) || entry.weightKg <= 0) continue;
    const weekTime = mondayStart(recordedAt).getTime();
    const days = weeks.get(weekTime) ?? new Map<string, number[]>();
    const key = localDayKey(recordedAt);
    days.set(key, [...(days.get(key) ?? []), entry.weightKg]);
    weeks.set(weekTime, days);
  }

  const currentWeekTime = mondayStart(now).getTime();
  return [...weeks.entries()]
    .sort(([left], [right]) => left - right)
    .map(([weekTime, days]) => {
      const dailyAverages = [...days.values()].map(mean);
      return {
        weekStart: new Date(weekTime).toISOString(),
        averageKg: mean(dailyAverages),
        measurementCount: [...days.values()].reduce((sum, values) => sum + values.length, 0),
        distinctDays: days.size,
        isComplete: weekTime < currentWeekTime,
      };
    });
}

export function getLatestReliableWeightKg(entries: WeightMeasurement[], now = new Date()) {
  const summaries = getWeeklyWeightSummaries(entries, now);
  return [...summaries].reverse().find((week) => week.distinctDays >= MIN_WEIGHT_DAYS)?.averageKg ?? null;
}

export function getTargetWeeklyChangeRange(
  goal: TrainingGoal,
  pace: GoalPace,
): [number, number] {
  if (goal === 'maintenance') return [-0.2, 0.2];
  if (goal === 'muscle_gain') {
    return pace === 'slow' ? [0.1, 0.25] : pace === 'moderate' ? [0.25, 0.4] : [0.4, 0.5];
  }
  return pace === 'slow' ? [-0.5, -0.25] : pace === 'moderate' ? [-0.75, -0.5] : [-1, -0.75];
}

function getWeeklyCalories(logs: CalorieLog[], weekStartIso: string) {
  const start = new Date(weekStartIso).getTime();
  const end = start + 7 * DAY_MS;
  const days = new Map<string, number>();
  for (const log of logs) {
    const loggedAt = new Date(log.loggedAt);
    const time = loggedAt.getTime();
    if (!Number.isFinite(time) || time < start || time >= end || !Number.isFinite(log.calories) || log.calories < 0) continue;
    const key = localDayKey(loggedAt);
    days.set(key, (days.get(key) ?? 0) + log.calories);
  }
  return {
    days: days.size,
    average: days.size ? mean([...days.values()]) : 0,
  };
}

function proposedDirection(goal: TrainingGoal, change: number, range: [number, number]) {
  if (change >= range[0] && change <= range[1]) return 0;
  if (goal === 'fat_loss') return change > range[1] ? -1 : 1;
  return change < range[0] ? 1 : -1;
}

function adjustmentStep(change: number, range: [number, number]) {
  const distance = change < range[0] ? range[0] - change : change - range[1];
  return distance >= 0.35 ? 150 : 100;
}

function clampTarget(input: {
  target: number;
  goal: TrainingGoal;
  maintenanceCalories: number;
  restingCalories: number;
}) {
  const generalFloor = Math.max(1200, input.restingCalories);
  if (input.goal === 'fat_loss') {
    return Math.min(input.maintenanceCalories, Math.max(input.target, generalFloor, input.maintenanceCalories - 500));
  }
  if (input.goal === 'muscle_gain') {
    return Math.max(
      input.maintenanceCalories,
      Math.min(input.target, input.maintenanceCalories + Math.min(500, input.maintenanceCalories * 0.2)),
    );
  }
  return Math.max(
    generalFloor,
    Math.min(input.maintenanceCalories + 200, Math.max(input.maintenanceCalories - 200, input.target)),
  );
}

function insufficient(
  state: AdaptiveNutritionState,
  targetRangePercent: [number, number],
  message: string,
  previousWeek: WeeklyWeightSummary | null,
  currentWeek: WeeklyWeightSummary | null,
  loggedFoodDays = 0,
): AdaptiveNutritionEvaluation {
  return {
    status: 'insufficient_data', message, nextState: state, shouldPersist: false,
    latestReliableWeightKg: currentWeek?.averageKg ?? previousWeek?.averageKg ?? null,
    previousWeek, currentWeek, targetRangePercent, weeklyChangePercent: null, loggedFoodDays,
  };
}

export function evaluateAdaptiveNutrition(input: {
  state: AdaptiveNutritionState;
  goal: TrainingGoal;
  pace: GoalPace;
  weightEntries: WeightMeasurement[];
  calorieLogs: CalorieLog[];
  baselineTargetCalories: number;
  maintenanceCalories: number;
  restingCalories: number;
  now?: Date;
}): AdaptiveNutritionEvaluation {
  const now = input.now ?? new Date();
  const state = input.state;
  const targetRangePercent = getTargetWeeklyChangeRange(input.goal, input.pace);
  const reliableWeight = getLatestReliableWeightKg(input.weightEntries, now);
  if (!state.enabled) {
    return {
      status: 'disabled', message: 'Hiệu chỉnh tự động đang tắt.', nextState: state, shouldPersist: false,
      latestReliableWeightKg: reliableWeight, previousWeek: null, currentWeek: null,
      targetRangePercent, weeklyChangePercent: null, loggedFoodDays: 0,
    };
  }

  const completed = getWeeklyWeightSummaries(input.weightEntries, now).filter((week) => week.isComplete);
  const currentWeek = completed.at(-1) ?? null;
  const previousWeek = completed.at(-2) ?? null;
  if (!previousWeek || !currentWeek) {
    return insufficient(state, targetRangePercent, 'Cần hai tuần đã kết thúc để so sánh.', previousWeek, currentWeek);
  }
  if (new Date(currentWeek.weekStart).getTime() - new Date(previousWeek.weekStart).getTime() !== 7 * DAY_MS) {
    return insufficient(state, targetRangePercent, 'Hai tuần cân gần nhất chưa liền nhau.', previousWeek, currentWeek);
  }
  if (previousWeek.distinctDays < MIN_WEIGHT_DAYS || currentWeek.distinctDays < MIN_WEIGHT_DAYS) {
    return insufficient(state, targetRangePercent, 'Mỗi tuần cần ít nhất 4 ngày cân.', previousWeek, currentWeek);
  }
  if (state.lastEvaluatedWeekStart === currentWeek.weekStart) {
    const change = (currentWeek.averageKg - previousWeek.averageKg) / previousWeek.averageKg * 100;
    return {
      status: 'already_evaluated', message: 'Tuần này đã được đánh giá; app sẽ chờ tuần trọn vẹn tiếp theo.',
      nextState: state, shouldPersist: false, latestReliableWeightKg: currentWeek.averageKg,
      previousWeek, currentWeek, targetRangePercent, weeklyChangePercent: change, loggedFoodDays: 0,
    };
  }

  const nutrition = getWeeklyCalories(input.calorieLogs, currentWeek.weekStart);
  if (nutrition.days < MIN_FOOD_DAYS) {
    return insufficient(state, targetRangePercent, 'Tuần mới nhất cần ít nhất 5 ngày ghi dinh dưỡng.', previousWeek, currentWeek, nutrition.days);
  }
  const targetBefore = Math.round(input.baselineTargetCalories + state.calorieAdjustment);
  if (targetBefore <= 0 || Math.abs(nutrition.average - targetBefore) / targetBefore > MAX_ADHERENCE_DRIFT) {
    return {
      status: 'poor_adherence', message: 'Lượng kcal đã ghi lệch mục tiêu quá 15%, nên app chưa đổi mục tiêu.',
      nextState: state, shouldPersist: false, latestReliableWeightKg: currentWeek.averageKg,
      previousWeek, currentWeek, targetRangePercent, weeklyChangePercent: null, loggedFoodDays: nutrition.days,
    };
  }

  const weeklyChangeKg = currentWeek.averageKg - previousWeek.averageKg;
  const weeklyChangePercent = weeklyChangeKg / previousWeek.averageKg * 100;
  // Bien dong >3%/tuan thuong qua lon de app tu coi la thay doi mo/co; giu muc tieu va bao nguoi dung ktra.
  if (Math.abs(weeklyChangePercent) > 3) {
    const targetBefore = Math.round(input.baselineTargetCalories + state.calorieAdjustment);
    const reason = 'Cân nặng đổi trên 3% trong một tuần; app giữ nguyên kcal vì có thể là dữ liệu lỗi, nước hoặc vấn đề cần được kiểm tra.';
    const record: AdaptiveNutritionRecord = {
      evaluatedAt: now.toISOString(), weekStart: currentWeek.weekStart,
      previousAverageKg: previousWeek.averageKg, currentAverageKg: currentWeek.averageKg,
      weeklyChangeKg, weeklyChangePercent, targetRangePercent,
      loggedFoodDays: nutrition.days, averageLoggedCalories: nutrition.average,
      targetCaloriesBefore: targetBefore, targetCaloriesAfter: targetBefore,
      calorieDelta: 0, status: 'safety_hold', reason,
    };
    const nextState = {
      ...state,
      lastEvaluatedWeekStart: currentWeek.weekStart,
      history: [...state.history, record].slice(-52),
    };
    return {
      status: 'safety_hold', message: reason, nextState, shouldPersist: true,
      latestReliableWeightKg: currentWeek.averageKg, previousWeek, currentWeek,
      targetRangePercent, weeklyChangePercent, loggedFoodDays: nutrition.days,
    };
  }
  const direction = proposedDirection(input.goal, weeklyChangePercent, targetRangePercent);
  let requestedAdjustment = state.calorieAdjustment;
  if (direction) requestedAdjustment += direction * adjustmentStep(weeklyChangePercent, targetRangePercent);
  requestedAdjustment = Math.max(-MAX_TOTAL_ADJUSTMENT, Math.min(MAX_TOTAL_ADJUSTMENT, requestedAdjustment));
  const targetAfter = Math.round(clampTarget({
    target: input.baselineTargetCalories + requestedAdjustment,
    goal: input.goal,
    maintenanceCalories: input.maintenanceCalories,
    restingCalories: input.restingCalories,
  }) / 10) * 10;
  const actualAdjustment = targetAfter - input.baselineTargetCalories;
  const calorieDelta = actualAdjustment - state.calorieAdjustment;
  const status: AdaptiveNutritionRecord['status'] = direction === 0 ? 'on_target' : calorieDelta === 0 ? 'safety_hold' : 'adjusted';
  const reason = status === 'on_target'
    ? 'Tốc độ cân nặng đang nằm trong dải mục tiêu.'
    : status === 'safety_hold'
      ? 'Xu hướng lệch mục tiêu nhưng đã chạm giới hạn an toàn của app.'
      : `App ${calorieDelta > 0 ? 'tăng' : 'giảm'} ${Math.abs(calorieDelta)} kcal/ngày cho tuần kế tiếp.`;
  const record: AdaptiveNutritionRecord = {
    evaluatedAt: now.toISOString(), weekStart: currentWeek.weekStart,
    previousAverageKg: previousWeek.averageKg, currentAverageKg: currentWeek.averageKg,
    weeklyChangeKg, weeklyChangePercent, targetRangePercent,
    loggedFoodDays: nutrition.days, averageLoggedCalories: nutrition.average,
    targetCaloriesBefore: targetBefore, targetCaloriesAfter: targetAfter,
    calorieDelta, status, reason,
  };
  const nextState: AdaptiveNutritionState = {
    ...state,
    calorieAdjustment: actualAdjustment,
    lastEvaluatedWeekStart: currentWeek.weekStart,
    history: [...state.history, record].slice(-52),
  };
  return {
    status, message: reason, nextState, shouldPersist: true,
    latestReliableWeightKg: currentWeek.averageKg, previousWeek, currentWeek,
    targetRangePercent, weeklyChangePercent, loggedFoodDays: nutrition.days,
  };
}
