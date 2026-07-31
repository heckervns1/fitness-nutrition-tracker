import assert from 'node:assert/strict';
import test from 'node:test';

import {
  DEFAULT_ADAPTIVE_NUTRITION_STATE,
  evaluateAdaptiveNutrition,
  getWeeklyWeightSummaries,
  type AdaptiveNutritionState,
} from './adaptive-nutrition';

const NOW = new Date('2026-07-13T09:00:00');

function weights(week: '2026-06-29' | '2026-07-06', values: number[]) {
  return values.map((weightKg, index) => {
    const date = new Date(`${week}T08:00:00`);
    date.setDate(date.getDate() + index);
    return { weightKg, recordedAt: date.toISOString() };
  });
}

function foodLogs(calories = 2400) {
  return [6, 7, 8, 9, 10].map((day) => ({ calories, loggedAt: `2026-07-${String(day).padStart(2, '0')}T12:00:00` }));
}

function evaluate(input: {
  currentWeights?: number[];
  goal?: 'muscle_gain' | 'fat_loss' | 'maintenance';
  pace?: 'slow' | 'moderate' | 'fast';
  state?: AdaptiveNutritionState;
  logs?: ReturnType<typeof foodLogs>;
}) {
  const goal = input.goal ?? 'muscle_gain';
  const baselineTargetCalories = goal === 'fat_loss' ? 1900 : 2400;
  return evaluateAdaptiveNutrition({
    state: input.state ?? DEFAULT_ADAPTIVE_NUTRITION_STATE,
    goal,
    pace: input.pace ?? 'slow',
    weightEntries: [...weights('2026-06-29', [70, 70, 70, 70]), ...weights('2026-07-06', input.currentWeights ?? [70, 70, 70, 70])],
    calorieLogs: input.logs ?? foodLogs(baselineTargetCalories),
    baselineTargetCalories,
    maintenanceCalories: 2200,
    restingCalories: 1650,
    now: NOW,
  });
}

test('moi ngay chi dong gop mot trung binh du can nhieu lan', () => {
  const summaries = getWeeklyWeightSummaries([
    { weightKg: 69, recordedAt: '2026-07-06T07:00:00' },
    { weightKg: 71, recordedAt: '2026-07-06T19:00:00' },
    { weightKg: 72, recordedAt: '2026-07-07T07:00:00' },
  ], NOW);
  assert.equal(summaries[0]?.averageKg, 71);
  assert.equal(summaries[0]?.distinctDays, 2);
  assert.equal(summaries[0]?.measurementCount, 3);
});

test('khong hieu chinh khi chua du ngay can', () => {
  const result = evaluateAdaptiveNutrition({
    state: DEFAULT_ADAPTIVE_NUTRITION_STATE,
    goal: 'muscle_gain', pace: 'slow',
    weightEntries: [...weights('2026-06-29', [70, 70]), ...weights('2026-07-06', [70, 70])],
    calorieLogs: foodLogs(), baselineTargetCalories: 2400, maintenanceCalories: 2200, restingCalories: 1650, now: NOW,
  });
  assert.equal(result.status, 'insufficient_data');
  assert.equal(result.shouldPersist, false);
});

test('tang kcal khi tang can cham hon muc tieu tang co', () => {
  const result = evaluate({ currentWeights: [70.02, 70.02, 70.02, 70.02] });
  assert.equal(result.status, 'adjusted');
  assert.equal(result.nextState.calorieAdjustment, 100);
});

test('giam kcal khi tang can nhanh hon muc tieu tang co', () => {
  const result = evaluate({ currentWeights: [70.5, 70.5, 70.5, 70.5] });
  assert.equal(result.status, 'adjusted');
  assert.equal(result.nextState.calorieAdjustment, -150);
});

test('giam kcal khi giam mo cham hon muc tieu', () => {
  const result = evaluate({ goal: 'fat_loss', currentWeights: [69.95, 69.95, 69.95, 69.95] });
  assert.equal(result.status, 'adjusted');
  assert.equal(result.nextState.calorieAdjustment, -100);
});

test('khong doi muc tieu khi log kcal lech qua 15 phan tram', () => {
  const result = evaluate({ currentWeights: [70.02, 70.02, 70.02, 70.02], logs: foodLogs(1700) });
  assert.equal(result.status, 'poor_adherence');
  assert.equal(result.shouldPersist, false);
});

test('moi tuan chi danh gia mot lan', () => {
  const first = evaluate({ currentWeights: [70.02, 70.02, 70.02, 70.02] });
  const second = evaluate({ currentWeights: [70.02, 70.02, 70.02, 70.02], state: first.nextState });
  assert.equal(second.status, 'already_evaluated');
  assert.equal(second.shouldPersist, false);
});

test('giu nguyen kcal khi can nang doi bat thuong tren 3 phan tram', () => {
  const result = evaluate({ currentWeights: [73, 73, 73, 73] });
  assert.equal(result.status, 'safety_hold');
  assert.equal(result.nextState.calorieAdjustment, 0);
  assert.equal(result.nextState.history.at(-1)?.calorieDelta, 0);
});
