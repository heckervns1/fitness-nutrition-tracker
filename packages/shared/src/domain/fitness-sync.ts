// Gop 2 ban snapshot (may nay vs may chu) khi revision lech nhau.
// Nguyen tac: k lam mat ban ghi nao co id; ban ghi bi xoa duoc nho bang deletedIds (tombstone).

type WithId = { id: string };
type SetLike = { completedAt: string };
type SessionLike = WithId & {
  startedAt: string;
  completedAt: string | null;
  exercises: Array<{ sets: SetLike[] }>;
};
type WeightLike = WithId & { recordedAt: string };
type FoodLike = WithId & { loggedAt: string };
type CheckinLike = WithId & { weekStart: string; submittedAt: string };
type AdaptiveLike = { lastEvaluatedWeekStart: string | null };

export type MergeableFitnessSnapshot<
  Meal extends WithId = WithId,
  Food extends FoodLike = FoodLike,
  Session extends SessionLike = SessionLike,
  Weight extends WeightLike = WeightLike,
  Override = unknown,
  Adaptive extends AdaptiveLike = AdaptiveLike,
  Checkin extends CheckinLike = CheckinLike,
> = {
  meals: Meal[];
  foodEntries: Food[];
  workoutSessions: Session[];
  weightEntries: Weight[];
  workoutExerciseOverrides: Record<string, Override>;
  adaptiveNutrition: Adaptive;
  weeklyCheckins: Checkin[];
  deletedIds: string[];
};

export const MAX_TOMBSTONES = 2_000;
export const overrideTombstone = (key: string) => `override:${key}`;

export function appendTombstones(current: string[], ids: string[]) {
  const next = [...current.filter((id) => !ids.includes(id)), ...ids];
  return next.slice(-MAX_TOMBSTONES);
}

function unionById<T extends WithId>(local: T[], remote: T[], deleted: Set<string>, prefer: (a: T, b: T) => T) {
  const byId = new Map<string, T>();
  for (const item of remote) if (!deleted.has(item.id)) byId.set(item.id, item);
  for (const item of local) {
    if (deleted.has(item.id)) continue;
    const existing = byId.get(item.id);
    byId.set(item.id, existing ? prefer(item, existing) : item);
  }
  return [...byId.values()];
}

const setCount = (session: SessionLike) => session.exercises.reduce((sum, exercise) => sum + exercise.sets.length, 0);
const time = (value: string | null | undefined) => {
  const parsed = value ? new Date(value).getTime() : Number.NaN;
  return Number.isFinite(parsed) ? parsed : 0;
};

function preferSession<T extends SessionLike>(local: T, remote: T) {
  if (Boolean(local.completedAt) !== Boolean(remote.completedAt)) return local.completedAt ? local : remote;
  return setCount(remote) > setCount(local) ? remote : local;
}

// Moi luc chi duoc co 1 buoi dang tap. Neu 2 may cung mo buoi: giu buoi moi nhat,
// buoi cu da co set thi dong lai tai thoi diem set cuoi, buoi cu rong thi bo.
function normalizeActiveSessions<T extends SessionLike>(sessions: T[]) {
  const sorted = [...sessions].sort((a, b) => time(b.startedAt) - time(a.startedAt));
  let activeSeen = false;
  const result: T[] = [];
  for (const session of sorted) {
    if (session.completedAt) { result.push(session); continue; }
    if (!activeSeen) { activeSeen = true; result.push(session); continue; }
    const lastSet = session.exercises.flatMap((exercise) => exercise.sets).map((set) => set.completedAt).sort().at(-1);
    if (lastSet) result.push({ ...session, completedAt: lastSet });
  }
  return result;
}

export function mergeFitnessSnapshots<S extends MergeableFitnessSnapshot>(local: S, remote: S): S {
  const deletedIds = appendTombstones(remote.deletedIds ?? [], local.deletedIds ?? []);
  const deleted = new Set(deletedIds);
  const keepLocal = <T>(item: T) => item;

  const overrides: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(remote.workoutExerciseOverrides ?? {})) {
    if (!deleted.has(overrideTombstone(key))) overrides[key] = value;
  }
  for (const [key, value] of Object.entries(local.workoutExerciseOverrides ?? {})) {
    if (!deleted.has(overrideTombstone(key))) overrides[key] = value;
  }

  const checkinsByWeek = new Map<string, CheckinLike>();
  for (const checkin of [...(remote.weeklyCheckins ?? []), ...(local.weeklyCheckins ?? [])] as CheckinLike[]) {
    const existing = checkinsByWeek.get(checkin.weekStart);
    if (!existing || time(checkin.submittedAt) >= time(existing.submittedAt)) checkinsByWeek.set(checkin.weekStart, checkin);
  }

  const localAdaptive = local.adaptiveNutrition as AdaptiveLike;
  const remoteAdaptive = remote.adaptiveNutrition as AdaptiveLike;
  const adaptiveNutrition = time(remoteAdaptive?.lastEvaluatedWeekStart) > time(localAdaptive?.lastEvaluatedWeekStart)
    ? remote.adaptiveNutrition
    : local.adaptiveNutrition;

  return {
    ...remote,
    ...local,
    meals: unionById(local.meals, remote.meals, deleted, keepLocal),
    foodEntries: unionById(local.foodEntries as FoodLike[], remote.foodEntries as FoodLike[], deleted, keepLocal)
      .sort((a, b) => time(a.loggedAt) - time(b.loggedAt)),
    workoutSessions: normalizeActiveSessions(unionById(local.workoutSessions as SessionLike[], remote.workoutSessions as SessionLike[], deleted, preferSession)),
    weightEntries: unionById(local.weightEntries as WeightLike[], remote.weightEntries as WeightLike[], deleted, keepLocal)
      .sort((a, b) => time(b.recordedAt) - time(a.recordedAt)),
    workoutExerciseOverrides: overrides,
    adaptiveNutrition,
    weeklyCheckins: [...checkinsByWeek.values()].sort((a, b) => time(a.weekStart) - time(b.weekStart)).slice(-104),
    deletedIds,
  } as S;
}

// Ho so onboarding la 1 object: ban nao sua sau cung thang (updatedAt, fallback completedAt).
export function pickNewerProfile<P extends { completedAt: string; updatedAt?: string | undefined }>(local: P | null, remote: P | null) {
  if (!local) return remote;
  if (!remote) return local;
  const localTime = time(local.updatedAt ?? local.completedAt);
  const remoteTime = time(remote.updatedAt ?? remote.completedAt);
  return remoteTime > localTime ? remote : local;
}
