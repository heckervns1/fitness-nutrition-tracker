/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { EquipmentId, OnboardingProfile, TrainingMuscleGroup, Weekday } from '@fittrack/shared';

import { generateWeeklyProgram, getExerciseSubstitutions } from './program';

const weekdays: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const programsByDays: Record<number, string[]> = {
  1: ['full-body-balanced', 'upper-lower'], 2: ['full-body-balanced', 'upper-lower'],
  3: ['full-body-balanced', 'upper-lower-full', 'ppl'], 4: ['upper-lower', 'full-body-focus', 'ppl-full'],
  5: ['ul-ppl', 'upper-lower-full', 'full-body-focus', 'upper-lower'], 6: ['ppl-x2', 'upper-lower-x3', 'full-body-focus'],
};
const equipmentSets: EquipmentId[][] = [
  ['bodyweight'],
  ['bodyweight', 'mat', 'resistance_band', 'pull_up_bar'],
  ['bodyweight', 'dumbbell', 'adjustable_bench'],
  ['bodyweight', 'dumbbell', 'barbell', 'squat_rack', 'adjustable_bench', 'cable_station', 'lat_pulldown', 'seated_row', 'chest_press', 'shoulder_press', 'leg_press', 'leg_extension', 'leg_curl', 'calf_raise'],
];
const focusOptions: TrainingMuscleGroup[][] = [[], ['glutes'], ['chest', 'back'], ['biceps', 'calves']];

function profile(overrides: Partial<OnboardingProfile>): OnboardingProfile {
  return {
    startingWeightKg: 70, goal: 'muscle_gain', goalPace: 'moderate', age: 25, heightCm: 172, biologicalSex: 'male',
    activityLevel: 'sedentary', plannedActivities: [], cardioPreference: 'none', equipmentIds: ['bodyweight'],
    availableDays: ['mon'], sessionDurationMinutes: 60, trainingLocation: 'home', selectedProgramId: 'full-body-balanced',
    focusMuscleGroups: [], focusVolumeStrategy: 'redistribute', completedAt: '2026-10-01T00:00:00.000Z', ...overrides,
  };
}

// Property test: moi to hop hop le tu onboarding phai sinh duoc lich, k throw (throw = man Tap luyen trang).
test('bo sinh lich k loi voi moi to hop ngay/chuong trinh/thiet bi/thoi luong/uu tien', () => {
  let checked = 0;
  for (const [dayCount, programs] of Object.entries(programsByDays)) {
    for (const selectedProgramId of programs) for (const equipmentIds of equipmentSets) for (const sessionDurationMinutes of [30, 60, 90] as const)
      for (const goal of ['fat_loss', 'muscle_gain', 'maintenance'] as const) for (const focusMuscleGroups of focusOptions) for (const focusVolumeStrategy of ['redistribute', 'extend'] as const) {
        const input = profile({ availableDays: weekdays.slice(0, Number(dayCount)), selectedProgramId, equipmentIds, sessionDurationMinutes, goal, focusMuscleGroups, focusVolumeStrategy });
        const week = generateWeeklyProgram(input);
        assert.equal(week.length, Number(dayCount));
        for (const workout of week) {
          assert.ok(workout.exercises.length > 0);
          for (const exercise of workout.exercises) {
            assert.ok(Number.isInteger(exercise.targetSets) && exercise.targetSets >= 2 && exercise.targetSets <= 4, `${exercise.name} ${exercise.targetSets} set`);
          }
          const names = workout.exercises.map((exercise) => exercise.name);
          assert.equal(new Set(names).size, names.length, `trung bai trong ${workout.title}: ${names.join(', ')}`);
        }
        checked += 1;
      }
  }
  assert.ok(checked > 1000);
});

test('bai thay the chi dung thiet bi nguoi dung co', () => {
  const input = profile({ equipmentIds: ['bodyweight', 'dumbbell'] });
  const options = getExerciseSubstitutions(input, { name: 'Bench Press', targetSets: 3, repRange: '6–10', restSeconds: 120, primaryMuscles: ['chest', 'triceps'] });
  assert.ok(options.length > 0);
  assert.ok(options.every((option) => !option.exercise.name.includes('Machine') && option.exercise.name !== 'Bench Press'));
});
