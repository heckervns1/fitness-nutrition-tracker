import assert from 'node:assert/strict';
import { test } from 'node:test';

import { appendTombstones, mergeFitnessSnapshots, overrideTombstone, pickNewerProfile } from './fitness-sync';
import { parseDecimalInput, parseIntegerInput } from './number-input';

const base = () => ({
  meals: [{ id: 'breakfast' }],
  foodEntries: [] as Array<{ id: string; loggedAt: string }>,
  workoutSessions: [] as Array<{ id: string; startedAt: string; completedAt: string | null; exercises: Array<{ sets: Array<{ completedAt: string }> }> }>,
  weightEntries: [] as Array<{ id: string; recordedAt: string }>,
  workoutExerciseOverrides: {} as Record<string, unknown>,
  adaptiveNutrition: { lastEvaluatedWeekStart: null as string | null },
  weeklyCheckins: [] as Array<{ id: string; weekStart: string; submittedAt: string }>,
  deletedIds: [] as string[],
});

test('doc so co dau phay theo ban phim tieng Viet', () => {
  assert.equal(parseDecimalInput('68,5'), 68.5);
  assert.equal(parseDecimalInput(' 72.25 '), 72.25);
  assert.equal(parseDecimalInput('1.234,5'), null);
  assert.equal(parseDecimalInput('abc'), null);
  assert.equal(parseDecimalInput(''), null);
  assert.equal(parseIntegerInput('10'), 10);
  assert.equal(parseIntegerInput('10,5'), null);
});

test('merge giu ban ghi cua ca hai thiet bi va k hoi sinh ban ghi da xoa', () => {
  const local = base();
  const remote = base();
  local.foodEntries = [{ id: 'f-local', loggedAt: '2026-10-02T01:00:00.000Z' }, { id: 'f-shared', loggedAt: '2026-10-01T01:00:00.000Z' }];
  local.deletedIds = ['f-deleted'];
  remote.foodEntries = [{ id: 'f-remote', loggedAt: '2026-10-03T01:00:00.000Z' }, { id: 'f-deleted', loggedAt: '2026-09-30T01:00:00.000Z' }, { id: 'f-shared', loggedAt: '2026-10-01T01:00:00.000Z' }];
  const merged = mergeFitnessSnapshots(local, remote);
  assert.deepEqual(merged.foodEntries.map((entry) => entry.id), ['f-shared', 'f-local', 'f-remote']);
  assert.ok(merged.deletedIds.includes('f-deleted'));
});

test('merge chi giu 1 buoi dang tap va dong buoi cu da co set', () => {
  const local = base();
  const remote = base();
  local.workoutSessions = [{ id: 'w-new', startedAt: '2026-10-04T10:00:00.000Z', completedAt: null, exercises: [{ sets: [] }] }];
  remote.workoutSessions = [{ id: 'w-old', startedAt: '2026-10-04T08:00:00.000Z', completedAt: null, exercises: [{ sets: [{ completedAt: '2026-10-04T08:20:00.000Z' }] }] }];
  const merged = mergeFitnessSnapshots(local, remote);
  assert.equal(merged.workoutSessions.filter((session) => !session.completedAt).length, 1);
  assert.equal(merged.workoutSessions.find((session) => session.id === 'w-old')?.completedAt, '2026-10-04T08:20:00.000Z');
});

test('cung 1 buoi tap thi uu tien ban da ket thuc', () => {
  const local = base();
  const remote = base();
  local.workoutSessions = [{ id: 'w', startedAt: '2026-10-04T08:00:00.000Z', completedAt: null, exercises: [{ sets: [{ completedAt: '2026-10-04T08:10:00.000Z' }] }] }];
  remote.workoutSessions = [{ id: 'w', startedAt: '2026-10-04T08:00:00.000Z', completedAt: '2026-10-04T09:00:00.000Z', exercises: [{ sets: [{ completedAt: '2026-10-04T08:10:00.000Z' }] }] }];
  assert.equal(mergeFitnessSnapshots(local, remote).workoutSessions[0]?.completedAt, '2026-10-04T09:00:00.000Z');
});

test('override bai thay da khoi phuc k bi merge tra lai', () => {
  const local = base();
  const remote = base();
  remote.workoutExerciseOverrides = { a: { name: 'A' }, b: { name: 'B' } };
  local.deletedIds = appendTombstones([], [overrideTombstone('a')]);
  local.workoutExerciseOverrides = { c: { name: 'C' } };
  assert.deepEqual(Object.keys(mergeFitnessSnapshots(local, remote).workoutExerciseOverrides).sort(), ['b', 'c']);
});

test('ho so: ban sua sau cung thang', () => {
  const older = { completedAt: '2026-10-01T00:00:00.000Z', updatedAt: '2026-10-02T00:00:00.000Z', goal: 'a' };
  const newer = { completedAt: '2026-10-01T00:00:00.000Z', updatedAt: '2026-10-03T00:00:00.000Z', goal: 'b' };
  assert.equal(pickNewerProfile(older, newer)?.goal, 'b');
  assert.equal(pickNewerProfile(newer, older)?.goal, 'b');
  assert.equal(pickNewerProfile(null, newer)?.goal, 'b');
});
