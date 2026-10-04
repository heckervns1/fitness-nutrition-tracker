import type { CardioPreference, EquipmentId, OnboardingProfile, Weekday } from '@fittrack/shared';

import type { ExercisePlan } from '@/features/data/fitness-data-context';

export type MuscleGroup = OnboardingProfile['focusMuscleGroups'][number];
export type SessionFocus = 'full' | 'upper' | 'lower' | 'push' | 'pull' | 'legs';
type Candidate = ExercisePlan & { equipment: EquipmentId[] };
type ExerciseRole = keyof typeof exerciseLibrary;
export type WeeklyWorkout = { id: string; weekday: Weekday; dayLabel: string; title: string; focus: SessionFocus; rationale: string; estimatedMinutes: number; exercises: ExercisePlan[] };
export type WeeklyMuscleVolume = { muscle: MuscleGroup; label: string; weightedSets: number; directSets: number; targetRange: [number, number] };
export type SubstitutionSort = 'recommended' | 'hypertrophy' | 'difficulty' | 'low_fatigue' | 'quick_setup';
export type ExerciseSubstitution = {
  exercise: ExercisePlan;
  role: string;
  equipment: string[];
  difficulty: number;
  hypertrophyScore: number;
  fatigueCost: number;
  setupCost: number;
  overallScore: number;
  reason: string;
};

const exerciseLibrary = {
  knee_dominant: [
    { name: 'Back Squat', targetSets: 3, repRange: '6–10', restSeconds: 150, primaryMuscles: ['quads', 'glutes'], equipment: ['barbell', 'squat_rack'] },
    { name: 'Leg Press', targetSets: 3, repRange: '8–12', restSeconds: 120, primaryMuscles: ['quads', 'glutes'], equipment: ['leg_press'] },
    { name: 'Goblet Squat', targetSets: 3, repRange: '8–12', restSeconds: 120, primaryMuscles: ['quads', 'glutes'], equipment: ['dumbbell'] },
    { name: 'Tempo Bodyweight Squat', targetSets: 3, repRange: '10–15', restSeconds: 90, primaryMuscles: ['quads', 'glutes'], equipment: [] },
    { name: 'Bulgarian Split Squat', targetSets: 3, repRange: '8–12 mỗi bên', restSeconds: 120, primaryMuscles: ['quads', 'glutes'], equipment: ['dumbbell', 'adjustable_bench'] },
  ],
  hip_hinge: [
    { name: 'Romanian Deadlift', targetSets: 3, repRange: '6–10', restSeconds: 150, primaryMuscles: ['hamstrings', 'glutes'], equipment: ['barbell'] },
    { name: 'Dumbbell Romanian Deadlift', targetSets: 3, repRange: '8–12', restSeconds: 120, primaryMuscles: ['hamstrings', 'glutes'], equipment: ['dumbbell'] },
    { name: 'Cable Pull-through', targetSets: 3, repRange: '10–15', restSeconds: 90, primaryMuscles: ['hamstrings', 'glutes'], equipment: ['cable_station'] },
    { name: 'Single-leg Glute Bridge', targetSets: 3, repRange: '10–15', restSeconds: 90, primaryMuscles: ['hamstrings', 'glutes'], equipment: [] },
    { name: 'Barbell Good Morning', targetSets: 3, repRange: '8–12', restSeconds: 120, primaryMuscles: ['hamstrings', 'glutes'], equipment: ['barbell', 'squat_rack'] },
  ],
  glute_direct: [
    { name: 'Barbell Hip Thrust', targetSets: 3, repRange: '8–12', restSeconds: 120, primaryMuscles: ['glutes', 'hamstrings'], equipment: ['barbell', 'adjustable_bench'] },
    { name: 'Dumbbell Hip Thrust', targetSets: 3, repRange: '10–15', restSeconds: 90, primaryMuscles: ['glutes', 'hamstrings'], equipment: ['dumbbell', 'adjustable_bench'] },
    { name: 'Single-leg Hip Thrust', targetSets: 3, repRange: '10–15 mỗi bên', restSeconds: 90, primaryMuscles: ['glutes', 'hamstrings'], equipment: [] },
    { name: 'Frog Pump', targetSets: 3, repRange: '15–25', restSeconds: 60, primaryMuscles: ['glutes'], equipment: [] },
  ],
  horizontal_push: [
    { name: 'Bench Press', targetSets: 3, repRange: '6–10', restSeconds: 150, primaryMuscles: ['chest', 'triceps'], equipment: ['barbell', 'adjustable_bench'] },
    { name: 'Machine Chest Press', targetSets: 3, repRange: '8–12', restSeconds: 120, primaryMuscles: ['chest', 'triceps'], equipment: ['chest_press'] },
    { name: 'Dumbbell Bench Press', targetSets: 3, repRange: '8–12', restSeconds: 120, primaryMuscles: ['chest', 'triceps'], equipment: ['dumbbell', 'adjustable_bench'] },
    { name: 'Push-up', targetSets: 3, repRange: '8–15', restSeconds: 90, primaryMuscles: ['chest', 'triceps'], equipment: [] },
    { name: 'Incline Dumbbell Press', targetSets: 3, repRange: '8–12', restSeconds: 120, primaryMuscles: ['chest', 'triceps'], equipment: ['dumbbell', 'adjustable_bench'] },
    { name: 'Dumbbell Floor Press', targetSets: 3, repRange: '8–12', restSeconds: 90, primaryMuscles: ['chest', 'triceps'], equipment: ['dumbbell'] },
  ],
  vertical_push: [
    { name: 'Machine Shoulder Press', targetSets: 3, repRange: '8–12', restSeconds: 120, primaryMuscles: ['shoulders', 'triceps'], equipment: ['shoulder_press'] },
    { name: 'Dumbbell Overhead Press', targetSets: 3, repRange: '6–10', restSeconds: 120, primaryMuscles: ['shoulders', 'triceps'], equipment: ['dumbbell'] },
    { name: 'Barbell Overhead Press', targetSets: 3, repRange: '6–10', restSeconds: 150, primaryMuscles: ['shoulders', 'triceps'], equipment: ['barbell'] },
    { name: 'Pike Push-up', targetSets: 3, repRange: '8–12', restSeconds: 90, primaryMuscles: ['shoulders', 'triceps'], equipment: [] },
    { name: 'Arnold Press', targetSets: 3, repRange: '8–12', restSeconds: 90, primaryMuscles: ['shoulders', 'triceps'], equipment: ['dumbbell'] },
    { name: 'Band Overhead Press', targetSets: 3, repRange: '10–15', restSeconds: 75, primaryMuscles: ['shoulders', 'triceps'], equipment: ['resistance_band'] },
  ],
  vertical_pull: [
    { name: 'Lat Pulldown', targetSets: 3, repRange: '8–12', restSeconds: 120, primaryMuscles: ['back', 'biceps'], equipment: ['lat_pulldown'] },
    { name: 'Pull-up / Assisted Pull-up', targetSets: 3, repRange: '5–10', restSeconds: 150, primaryMuscles: ['back', 'biceps'], equipment: ['pull_up_bar'] },
    { name: 'Cable Lat Pulldown', targetSets: 3, repRange: '8–12', restSeconds: 120, primaryMuscles: ['back', 'biceps'], equipment: ['cable_station'] },
    { name: 'Prone Lat Sweep', targetSets: 3, repRange: '10–15', restSeconds: 90, primaryMuscles: ['back'], equipment: [] },
    { name: 'Chin-up / Assisted Chin-up', targetSets: 3, repRange: '5–10', restSeconds: 150, primaryMuscles: ['back', 'biceps'], equipment: ['pull_up_bar'] },
    { name: 'Band Lat Pulldown', targetSets: 3, repRange: '10–15', restSeconds: 75, primaryMuscles: ['back', 'biceps'], equipment: ['resistance_band', 'pull_up_bar'] },
  ],
  horizontal_pull: [
    { name: 'Seated Cable Row', targetSets: 3, repRange: '8–12', restSeconds: 120, primaryMuscles: ['back', 'biceps'], equipment: ['seated_row'] },
    { name: 'One-arm Dumbbell Row', targetSets: 3, repRange: '8–12', restSeconds: 120, primaryMuscles: ['back', 'biceps'], equipment: ['dumbbell'] },
    { name: 'Cable Row', targetSets: 3, repRange: '8–12', restSeconds: 120, primaryMuscles: ['back', 'biceps'], equipment: ['cable_station'] },
    { name: 'Prone W Raise', targetSets: 3, repRange: '10–15', restSeconds: 90, primaryMuscles: ['back', 'shoulders'], equipment: [] },
    { name: 'Chest-supported Dumbbell Row', targetSets: 3, repRange: '8–12', restSeconds: 90, primaryMuscles: ['back', 'biceps'], equipment: ['dumbbell', 'adjustable_bench'] },
    { name: 'Barbell Bent-over Row', targetSets: 3, repRange: '6–10', restSeconds: 120, primaryMuscles: ['back', 'biceps'], equipment: ['barbell'] },
    { name: 'Band Row', targetSets: 3, repRange: '10–15', restSeconds: 75, primaryMuscles: ['back', 'biceps'], equipment: ['resistance_band'] },
  ],
  chest_isolation: [
    { name: 'Cable Fly', targetSets: 2, repRange: '10–15', restSeconds: 75, primaryMuscles: ['chest'], equipment: ['cable_station'] },
    { name: 'Dumbbell Fly', targetSets: 2, repRange: '10–15', restSeconds: 75, primaryMuscles: ['chest'], equipment: ['dumbbell', 'adjustable_bench'] },
    { name: 'Push-up dài biên độ', targetSets: 2, repRange: '10–15', restSeconds: 75, primaryMuscles: ['chest'], equipment: [] },
    { name: 'Band Chest Fly', targetSets: 2, repRange: '12–20', restSeconds: 60, primaryMuscles: ['chest'], equipment: ['resistance_band'] },
  ],
  lateral_delt: [
    { name: 'Cable Lateral Raise', targetSets: 2, repRange: '10–15', restSeconds: 75, primaryMuscles: ['shoulders'], equipment: ['cable_station'] },
    { name: 'Dumbbell Lateral Raise', targetSets: 2, repRange: '10–15', restSeconds: 75, primaryMuscles: ['shoulders'], equipment: ['dumbbell'] },
    { name: 'Wall Lateral Raise Isometric', targetSets: 2, repRange: '20–40 giây', restSeconds: 60, primaryMuscles: ['shoulders'], equipment: [] },
    { name: 'Lean-away Dumbbell Lateral Raise', targetSets: 2, repRange: '10–15', restSeconds: 60, primaryMuscles: ['shoulders'], equipment: ['dumbbell'] },
  ],
  rear_delt: [
    { name: 'Cable Reverse Fly', targetSets: 2, repRange: '10–15', restSeconds: 75, primaryMuscles: ['shoulders', 'back'], equipment: ['cable_station'] },
    { name: 'Dumbbell Reverse Fly', targetSets: 2, repRange: '10–15', restSeconds: 75, primaryMuscles: ['shoulders', 'back'], equipment: ['dumbbell'] },
    { name: 'Prone Reverse Fly', targetSets: 2, repRange: '10–15', restSeconds: 60, primaryMuscles: ['shoulders', 'back'], equipment: [] },
    { name: 'Band Face Pull', targetSets: 2, repRange: '12–20', restSeconds: 60, primaryMuscles: ['shoulders', 'back'], equipment: ['resistance_band'] },
  ],
  biceps: [
    { name: 'Incline Dumbbell Curl', targetSets: 2, repRange: '8–12', restSeconds: 75, primaryMuscles: ['biceps'], equipment: ['dumbbell', 'adjustable_bench'] },
    { name: 'Cable Curl', targetSets: 2, repRange: '10–15', restSeconds: 75, primaryMuscles: ['biceps'], equipment: ['cable_station'] },
    { name: 'Band Curl', targetSets: 2, repRange: '10–15', restSeconds: 60, primaryMuscles: ['biceps'], equipment: ['resistance_band'] },
    { name: 'Self-resisted Curl', targetSets: 2, repRange: '10–15', restSeconds: 60, primaryMuscles: ['biceps'], equipment: [] },
    { name: 'Dumbbell Hammer Curl', targetSets: 2, repRange: '8–12', restSeconds: 60, primaryMuscles: ['biceps'], equipment: ['dumbbell'] },
    { name: 'Barbell Curl', targetSets: 2, repRange: '8–12', restSeconds: 75, primaryMuscles: ['biceps'], equipment: ['barbell'] },
  ],
  triceps: [
    { name: 'Overhead Cable Triceps Extension', targetSets: 2, repRange: '10–15', restSeconds: 75, primaryMuscles: ['triceps'], equipment: ['cable_station'] },
    { name: 'Dumbbell Overhead Triceps Extension', targetSets: 2, repRange: '10–15', restSeconds: 75, primaryMuscles: ['triceps'], equipment: ['dumbbell'] },
    { name: 'Band Overhead Triceps Extension', targetSets: 2, repRange: '10–15', restSeconds: 60, primaryMuscles: ['triceps'], equipment: ['resistance_band'] },
    { name: 'Close-grip Push-up', targetSets: 2, repRange: '8–15', restSeconds: 75, primaryMuscles: ['triceps', 'chest'], equipment: [] },
    { name: 'Cable Triceps Pushdown', targetSets: 2, repRange: '10–15', restSeconds: 60, primaryMuscles: ['triceps'], equipment: ['cable_station'] },
    { name: 'Dumbbell Skull Crusher', targetSets: 2, repRange: '8–12', restSeconds: 75, primaryMuscles: ['triceps'], equipment: ['dumbbell', 'adjustable_bench'] },
  ],
  knee_extension: [
    { name: 'Leg Extension', targetSets: 2, repRange: '10–15', restSeconds: 75, primaryMuscles: ['quads'], equipment: ['leg_extension'] },
    { name: 'Front-foot Elevated Split Squat', targetSets: 2, repRange: '8–12', restSeconds: 90, primaryMuscles: ['quads', 'glutes'], equipment: ['dumbbell'] },
    { name: 'Reverse Lunge', targetSets: 2, repRange: '8–12', restSeconds: 90, primaryMuscles: ['quads', 'glutes'], equipment: [] },
  ],
  knee_flexion: [
    { name: 'Seated Leg Curl', targetSets: 3, repRange: '8–12', restSeconds: 90, primaryMuscles: ['hamstrings'], equipment: ['leg_curl'] },
    { name: 'Band Leg Curl', targetSets: 3, repRange: '10–15', restSeconds: 75, primaryMuscles: ['hamstrings'], equipment: ['resistance_band'] },
    { name: 'Sliding Leg Curl', targetSets: 3, repRange: '8–15', restSeconds: 90, primaryMuscles: ['hamstrings'], equipment: [] },
    { name: 'Nordic Hamstring Curl', targetSets: 2, repRange: '5–10', restSeconds: 120, primaryMuscles: ['hamstrings'], equipment: [] },
  ],
  calves: [
    { name: 'Standing Calf Raise', targetSets: 2, repRange: '10–15', restSeconds: 75, primaryMuscles: ['calves'], equipment: ['calf_raise'] },
    { name: 'Dumbbell Standing Calf Raise', targetSets: 2, repRange: '10–15', restSeconds: 75, primaryMuscles: ['calves'], equipment: ['dumbbell'] },
    { name: 'Single-leg Standing Calf Raise', targetSets: 2, repRange: '12–20', restSeconds: 60, primaryMuscles: ['calves'], equipment: [] },
    { name: 'Seated Dumbbell Calf Raise', targetSets: 2, repRange: '12–20', restSeconds: 60, primaryMuscles: ['calves'], equipment: ['dumbbell', 'adjustable_bench'] },
  ],
  core: [
    { name: 'Cable Pallof Press', targetSets: 2, repRange: '10–15 mỗi bên', restSeconds: 60, primaryMuscles: ['core'], equipment: ['cable_station'] },
    { name: 'Weighted Dead Bug', targetSets: 2, repRange: '8–12 mỗi bên', restSeconds: 60, primaryMuscles: ['core'], equipment: ['dumbbell'] },
    { name: 'Dead Bug', targetSets: 2, repRange: '8–12 mỗi bên', restSeconds: 60, primaryMuscles: ['core'], equipment: [] },
    { name: 'Side Plank', targetSets: 2, repRange: '20–45 giây mỗi bên', restSeconds: 60, primaryMuscles: ['core'], equipment: ['mat'] },
  ],
} satisfies Record<string, Candidate[]>;

const focusRoles: Record<SessionFocus, ExerciseRole[]> = {
  full: ['knee_dominant', 'horizontal_push', 'vertical_pull', 'hip_hinge', 'horizontal_pull', 'lateral_delt', 'core'],
  upper: ['horizontal_push', 'horizontal_pull', 'vertical_pull', 'vertical_push', 'lateral_delt', 'biceps', 'triceps'],
  lower: ['knee_dominant', 'hip_hinge', 'knee_flexion', 'knee_extension', 'calves', 'core', 'knee_dominant'],
  push: ['horizontal_push', 'vertical_push', 'chest_isolation', 'lateral_delt', 'triceps', 'triceps', 'core'],
  pull: ['vertical_pull', 'horizontal_pull', 'rear_delt', 'biceps', 'biceps', 'lateral_delt', 'core'],
  legs: ['knee_dominant', 'hip_hinge', 'knee_flexion', 'knee_extension', 'calves', 'core', 'knee_dominant'],
};

const upperRoleRotations: ExerciseRole[][] = [
  ['horizontal_push', 'horizontal_pull', 'vertical_pull', 'vertical_push', 'lateral_delt', 'biceps', 'triceps'],
  ['horizontal_push', 'vertical_pull', 'horizontal_pull', 'vertical_push', 'rear_delt', 'triceps', 'biceps'],
];
const fullBodyRoleRotations: ExerciseRole[][] = [
  ['knee_dominant', 'horizontal_push', 'vertical_pull', 'hip_hinge', 'horizontal_pull', 'lateral_delt', 'core'],
  ['knee_dominant', 'vertical_push', 'horizontal_pull', 'hip_hinge', 'horizontal_push', 'core', 'triceps'],
  ['knee_dominant', 'horizontal_push', 'vertical_pull', 'hip_hinge', 'vertical_push', 'biceps', 'triceps'],
];

const lowerMuscles = new Set<MuscleGroup>(['quads', 'hamstrings', 'glutes', 'calves']);
const upperMuscles = new Set<MuscleGroup>(['chest', 'back', 'shoulders', 'biceps', 'triceps']);
const weekdayLabels: Record<Weekday, string> = { mon: 'T2', tue: 'T3', wed: 'T4', thu: 'T5', fri: 'T6', sat: 'T7', sun: 'CN' };
const weekdayOrder: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

function canUse(candidate: Candidate, available: Set<EquipmentId>) { return candidate.equipment.every((item) => available.has(item)); }
function validForFocus(exercise: ExercisePlan, focus: SessionFocus) {
  const muscles = exercise.primaryMuscles as MuscleGroup[];
  if (focus === 'upper' || focus === 'push' || focus === 'pull') return !muscles.some((muscle) => lowerMuscles.has(muscle));
  if (focus === 'lower' || focus === 'legs') return !muscles.some((muscle) => upperMuscles.has(muscle));
  return true;
}

function rolesForSession(focus: SessionFocus, variant: number) {
  if (focus === 'upper') return upperRoleRotations[variant % upperRoleRotations.length];
  if (focus === 'full') return fullBodyRoleRotations[variant % fullBodyRoleRotations.length];
  return focusRoles[focus];
}

function evidenceBasedRest(seconds: number) {
  if (seconds >= 150) return 120; // compound ta tu do nang
  if (seconds >= 120) return 90; // compound may/ta don noi chung
  if (seconds >= 75) return 60; // isolation va bai phu
  return Math.max(45, seconds); // core va bai nhe
}

// Vai tro lap lai trong 1 buoi (vd Lower co 2 slot knee_dominant) ma thiet bi chi cho 1 bai
// thi chuyen sang vai tro gan nhat thay vi lap lai dung 1 bai trong cung buoi.
const fallbackRoles: Partial<Record<ExerciseRole, ExerciseRole[]>> = {
  knee_dominant: ['glute_direct', 'knee_extension'],
  hip_hinge: ['glute_direct', 'knee_flexion'],
  triceps: ['chest_isolation', 'lateral_delt'],
  biceps: ['rear_delt'],
};

function buildSession(profile: OnboardingProfile, focus: SessionFocus, variant: number) {
  const available = new Set(profile.equipmentIds);
  const count = profile.sessionDurationMinutes === 30 ? 4 : profile.sessionDurationMinutes === 60 ? 6 : 7;
  const roleOccurrences = new Map<ExerciseRole, number>();
  const usedNames = new Set<string>();
  const exercises: ExercisePlan[] = [];
  for (const role of rolesForSession(focus, variant).slice(0, count)) {
    const occurrence = roleOccurrences.get(role) ?? 0;
    roleOccurrences.set(role, occurrence + 1);
    // Giu dung lua chon cu (xoay theo variant) neu chua trung; trung thi lay bai ke tiep chua dung.
    const pick = (candidateRole: ExerciseRole, offset: number) => {
      const compatible = exerciseLibrary[candidateRole].filter((candidate) => canUse(candidate, available));
      for (let step = 0; step < compatible.length; step += 1) {
        const candidate = compatible[(variant + offset + step) % compatible.length];
        if (candidate && !usedNames.has(candidate.name)) return candidate;
      }
      return undefined;
    };
    const candidate = pick(role, occurrence)
      ?? (fallbackRoles[role] ?? []).map((fallback) => pick(fallback, 0)).find((item) => item && validForFocus(item, focus));
    if (!candidate) continue;
    usedNames.add(candidate.name);
    const targetSets = profile.goal === 'maintenance' ? Math.min(candidate.targetSets, 2) : candidate.targetSets;
    const exercise: ExercisePlan = { name: candidate.name, targetSets, repRange: candidate.repRange, restSeconds: evidenceBasedRest(candidate.restSeconds), primaryMuscles: [...candidate.primaryMuscles] };
    if (!validForFocus(exercise, focus)) throw new Error(`Invalid ${focus} exercise: ${exercise.name}`);
    exercises.push(exercise);
  }
  return exercises;
}

const muscleLabels: Record<MuscleGroup, string> = {
  chest: 'Ngực', back: 'Lưng', shoulders: 'Vai', biceps: 'Biceps', triceps: 'Triceps',
  quads: 'Đùi trước', hamstrings: 'Đùi sau', glutes: 'Mông', calves: 'Bắp chân', core: 'Core',
};
const muscleOrder = Object.keys(muscleLabels) as MuscleGroup[];
export function muscleLabel(muscle: string) { return muscleLabels[muscle as MuscleGroup] ?? muscle; }
const majorMuscles = new Set<MuscleGroup>(['chest', 'back', 'shoulders', 'quads', 'hamstrings', 'glutes']);
const armMuscles = new Set<MuscleGroup>(['biceps', 'triceps']);

function targetForMuscle(muscle: MuscleGroup, goal: OnboardingProfile['goal']) {
  if (goal === 'muscle_gain') {
    if (muscle === 'glutes') return { ideal: 8, range: [6, 10] as [number, number] };
    if (muscle === 'core') return { ideal: 4, range: [2, 6] as [number, number] };
    if (majorMuscles.has(muscle)) return { ideal: 10, range: [8, 12] as [number, number] };
    if (armMuscles.has(muscle)) return { ideal: 8, range: [6, 10] as [number, number] };
    return { ideal: 6, range: [4, 8] as [number, number] };
  }
  if (muscle === 'glutes') return { ideal: 6, range: [4, 8] as [number, number] };
  if (muscle === 'core') return { ideal: 4, range: [2, 6] as [number, number] };
  if (majorMuscles.has(muscle)) return { ideal: 8, range: [6, 10] as [number, number] };
  return { ideal: 6, range: [4, 8] as [number, number] };
}

function setContribution(exercise: ExercisePlan, muscle: MuscleGroup) {
  const index = exercise.primaryMuscles.indexOf(muscle);
  if (index === 0) return 1;
  return index > 0 ? 0.5 : 0;
}

function summarizeVolume(exercises: ExercisePlan[], goal: OnboardingProfile['goal'], focusedMuscles: MuscleGroup[] = []): WeeklyMuscleVolume[] {
  return muscleOrder.map((muscle) => {
    const weightedSets = exercises.reduce((sum, exercise) => sum + exercise.targetSets * setContribution(exercise, muscle), 0);
    const directSets = exercises.reduce((sum, exercise) => sum + (exercise.primaryMuscles[0] === muscle ? exercise.targetSets : 0), 0);
    const baseTarget = targetForMuscle(muscle, goal);
    const targetRange: [number, number] = focusedMuscles.includes(muscle)
      ? [baseTarget.range[0] + 2, baseTarget.range[1] + (focusedMuscles.length === 1 ? 4 : 3)]
      : baseTarget.range;
    return { muscle, label: muscleLabels[muscle], weightedSets, directSets, targetRange };
  });
}

function balanceWeeklyVolume(rawSessions: ExercisePlan[][], goal: OnboardingProfile['goal'], focuses: SessionFocus[]) {
  const sessions = rawSessions.map((session) => session.map((exercise) => ({ ...exercise, targetSets: Math.min(3, Math.max(2, exercise.targetSets)) })));
  const maximums = rawSessions.map((session) => session.map(() => 4));
  const flat = () => sessions.flat();

  // Bat dau 2-3 working set/bai, chi cat neu ca buoi lam volume tuan vuot tran.
  // 4 set chi dung khi nhom co van thieu volume that.
  for (let attempt = 0; attempt < 300; attempt += 1) {
    const volumes = summarizeVolume(flat(), goal);
    const over = volumes.filter((item) => item.weightedSets > item.targetRange[1]).sort((a, b) => (b.weightedSets - b.targetRange[1]) - (a.weightedSets - a.targetRange[1]))[0];
    if (!over) break;
    const candidates = sessions.flatMap((session, sessionIndex) => session.map((exercise, exerciseIndex) => ({ exercise, sessionIndex, exerciseIndex })))
      .filter(({ exercise }) => exercise.targetSets > 2 && setContribution(exercise, over.muscle) > 0)
      .sort((a, b) => b.exercise.targetSets - a.exercise.targetSets || setContribution(b.exercise, over.muscle) - setContribution(a.exercise, over.muscle));
    const candidate = candidates.find(({ exercise }) => exercise.primaryMuscles.every((item) => {
      const entry = volumes.find((volume) => volume.muscle === item)!;
      return entry.weightedSets - setContribution(exercise, item as MuscleGroup) >= entry.targetRange[0];
    })) ?? candidates[0];
    if (!candidate) break;
    candidate.exercise.targetSets -= 1;
  }

  // Co phu tinh 0,5 set. Chi them khi co chinh con thieu va cac co lien quan chua cham tran.
  for (const muscle of muscleOrder) {
    const target = targetForMuscle(muscle, goal);
    let attempts = 0;
    while ((summarizeVolume(flat(), goal).find((item) => item.muscle === muscle)?.weightedSets ?? 0) < target.ideal && attempts < 100) {
      attempts += 1;
      const candidates = sessions.flatMap((session, sessionIndex) => session.map((exercise, exerciseIndex) => ({ exercise, sessionIndex, exerciseIndex })))
        .filter(({ exercise, sessionIndex, exerciseIndex }) => exercise.primaryMuscles[0] === muscle && exercise.targetSets < maximums[sessionIndex][exerciseIndex])
        .sort((a, b) => a.exercise.targetSets - b.exercise.targetSets || a.sessionIndex - b.sessionIndex);
      const candidate = candidates.find(({ exercise }) => exercise.primaryMuscles.every((item) => {
        const current = summarizeVolume(flat(), goal).find((entry) => entry.muscle === item)?.weightedSets ?? 0;
        return current + setContribution(exercise, item as MuscleGroup) <= targetForMuscle(item as MuscleGroup, goal).range[1];
      }));
      if (!candidate) break;
      candidate.exercise.targetSets += 1;
    }
  }

  const grouped = new Map<string, { exercise: ExercisePlan; sessionIndex: number; exerciseIndex: number }[]>();
  sessions.forEach((session, sessionIndex) => session.forEach((exercise, exerciseIndex) => {
    const key = exercise.primaryMuscles.join('|');
    grouped.set(key, [...(grouped.get(key) ?? []), { exercise, sessionIndex, exerciseIndex }]);
  }));
  for (const entries of grouped.values()) {
    for (let attempt = 0; attempt < 50; attempt += 1) {
      const totals = new Map<number, number>();
      entries.forEach(({ exercise, sessionIndex }) => totals.set(sessionIndex, (totals.get(sessionIndex) ?? 0) + exercise.targetSets));
      const ordered = [...totals.entries()].sort((a, b) => a[1] - b[1]);
      const receiverSession = ordered[0]?.[0];
      const donorSession = ordered.at(-1)?.[0];
      if (receiverSession === undefined || donorSession === undefined || (totals.get(donorSession) ?? 0) - (totals.get(receiverSession) ?? 0) <= 1) break;
      const donor = entries.find((entry) => entry.sessionIndex === donorSession && entry.exercise.targetSets > 2);
      const receiver = entries.find((entry) => entry.sessionIndex === receiverSession && entry.exercise.targetSets < maximums[entry.sessionIndex][entry.exerciseIndex]);
      if (!donor || !receiver) break;
      donor.exercise.targetSets -= 1;
      receiver.exercise.targetSets += 1;
    }
  }
  for (const focus of new Set(focuses)) {
    const focusSessions = focuses.flatMap((item, index) => item === focus ? [index] : []);
    for (let attempt = 0; attempt < 100; attempt += 1) {
      const totals = new Map(focusSessions.map((sessionIndex) => [sessionIndex, sessions[sessionIndex].reduce((sum, exercise) => sum + exercise.targetSets, 0)]));
      const ordered = [...totals.entries()].sort((a, b) => a[1] - b[1]);
      const receiverSession = ordered[0]?.[0];
      const donorSession = ordered.at(-1)?.[0];
      if (receiverSession === undefined || donorSession === undefined || (totals.get(donorSession) ?? 0) - (totals.get(receiverSession) ?? 0) <= 2) break;
      const matchingPair = [...grouped.values()].map((entries) => ({
        donor: entries.find((entry) => entry.sessionIndex === donorSession && entry.exercise.targetSets > 2),
        receiver: entries.find((entry) => entry.sessionIndex === receiverSession && entry.exercise.targetSets < maximums[entry.sessionIndex][entry.exerciseIndex]),
      })).find((pair) => pair.donor && pair.receiver);
      if (!matchingPair?.donor || !matchingPair.receiver) break;
      matchingPair.donor.exercise.targetSets -= 1;
      matchingPair.receiver.exercise.targetSets += 1;
    }
  }
  if (flat().some((exercise) => !Number.isInteger(exercise.targetSets) || exercise.targetSets < 2 || exercise.targetSets > 4)) {
    throw new Error('Every exercise must contain 2–4 integer work sets.');
  }
  return sessions;
}

const specializationRoles: Record<MuscleGroup, ExerciseRole[]> = {
  chest: ['chest_isolation', 'horizontal_push'], back: ['vertical_pull', 'horizontal_pull'],
  shoulders: ['lateral_delt', 'rear_delt', 'vertical_push'], biceps: ['biceps'], triceps: ['triceps'],
  quads: ['knee_extension', 'knee_dominant'], hamstrings: ['knee_flexion', 'hip_hinge'],
  glutes: ['glute_direct', 'hip_hinge', 'knee_dominant'], calves: ['calves'], core: ['core'],
};

function directCandidate(profile: OnboardingProfile, muscle: MuscleGroup, focus: SessionFocus, usedNames: Set<string>) {
  const available = new Set(profile.equipmentIds);
  for (const role of specializationRoles[muscle]) {
    const candidate = exerciseLibrary[role].find((item) => item.primaryMuscles[0] === muscle && canUse(item, available) && !usedNames.has(item.name) && validForFocus(item, focus));
    if (candidate) return { name: candidate.name, targetSets: 2, repRange: candidate.repRange, restSeconds: evidenceBasedRest(candidate.restSeconds), primaryMuscles: [...candidate.primaryMuscles] } satisfies ExercisePlan;
  }
  return null;
}

function specializeWeeklyVolume(profile: OnboardingProfile, baseSessions: ExercisePlan[][], focuses: SessionFocus[]) {
  const focused = profile.focusMuscleGroups ?? [];
  const sessions = baseSessions.map((session) => session.map((exercise) => ({ ...exercise, primaryMuscles: [...exercise.primaryMuscles] })));
  if (focused.length === 0) return sessions;
  const bonusPerMuscle = focused.length === 1 ? 4 : 3;
  const usedNames = new Set(sessions.flat().map((exercise) => exercise.name));

  for (const muscle of focused) {
    let remaining = bonusPerMuscle;
    while (remaining > 0) {
      const receivers = sessions.flatMap((session, sessionIndex) => session.map((exercise) => ({ exercise, sessionIndex })))
        .filter(({ exercise }) => exercise.primaryMuscles[0] === muscle && exercise.targetSets < 4)
        .sort((a, b) => a.exercise.targetSets - b.exercise.targetSets);
      const receiver = receivers[0];
      if (!receiver) break;
      if (profile.focusVolumeStrategy === 'redistribute') {
        const volumes = summarizeVolume(sessions.flat(), profile.goal);
        const donor = sessions.flatMap((session, sessionIndex) => session.map((exercise) => ({ exercise, sessionIndex })))
          .filter(({ exercise }) => exercise.targetSets > 2 && !focused.includes(exercise.primaryMuscles[0] as MuscleGroup))
          .find(({ exercise }) => {
            const primary = exercise.primaryMuscles[0] as MuscleGroup;
            const current = volumes.find((item) => item.muscle === primary)?.weightedSets ?? 0;
            return current - 1 >= targetForMuscle(primary, profile.goal).range[0];
          });
        if (!donor) break;
        donor.exercise.targetSets -= 1;
      }
      receiver.exercise.targetSets += 1;
      remaining -= 1;
    }

    while (remaining >= 2) {
      const eligibleSessions = sessions.map((session, sessionIndex) => ({ session, sessionIndex, candidate: directCandidate(profile, muscle, focuses[sessionIndex], usedNames) }))
        .filter((item): item is { session: ExercisePlan[]; sessionIndex: number; candidate: ExercisePlan } => Boolean(item.candidate))
        .sort((a, b) => a.session.reduce((sum, exercise) => sum + exercise.targetSets, 0) - b.session.reduce((sum, exercise) => sum + exercise.targetSets, 0));
      const target = eligibleSessions[0];
      if (!target) break;
      if (profile.focusVolumeStrategy === 'redistribute') {
        let donorIndex = -1;
        for (let index = target.session.length - 1; index >= 0; index -= 1) {
          const exercise = target.session[index];
          if (!focused.includes(exercise.primaryMuscles[0] as MuscleGroup) && exercise.targetSets === 2) {
            donorIndex = index;
            break;
          }
        }
        if (donorIndex < 0) break;
        target.session.splice(donorIndex, 1);
      }
      target.session.push(target.candidate);
      usedNames.add(target.candidate.name);
      remaining -= 2;
    }
  }
  return sessions;
}

function focusesForProgram(programId: string, dayCount: number): SessionFocus[] {
  // Profile Upper/Lower 5 ngay cu dc doi thanh UL/PPL hybrid de volume than tren k bi qua tay.
  if (programId === 'upper-lower' && dayCount === 5) return ['upper', 'lower', 'push', 'pull', 'legs'];
  const map: Record<string, SessionFocus[]> = {
    'upper-lower': ['upper', 'lower'], 'upper-lower-full': ['upper', 'lower', 'full'],
    ppl: ['push', 'pull', 'legs'], 'ppl-full': ['push', 'pull', 'legs', 'full'],
    'ul-ppl': ['upper', 'lower', 'push', 'pull', 'legs'], 'ppl-x2': ['push', 'pull', 'legs'],
    'upper-lower-x3': ['upper', 'lower'], 'full-body-balanced': ['full'], 'full-body-focus': ['full'],
  };
  const pattern = map[programId] ?? ['full'];
  return Array.from({ length: dayCount }, (_, index) => pattern[index % pattern.length]);
}

const focusTitles: Record<SessionFocus, string> = { full: 'Full Body', upper: 'Upper', lower: 'Lower', push: 'Push', pull: 'Pull', legs: 'Legs' };
const focusRationales: Record<SessionFocus, string> = {
  full: 'Toàn thân: một bài gối, một đẩy ngang, một kéo dọc, một hip hinge và phụ trợ.',
  upper: 'Chỉ thân trên: ngực, lưng, vai và tay; validator cấm bài quads/hamstrings/glutes/calves.',
  lower: 'Chỉ thân dưới: quads, hamstrings, glutes, calves và core; không chứa bài thân trên.',
  push: 'Ngực, vai và triceps; bài ưu tiên được đặt trước.', pull: 'Lưng, vai sau và biceps; cân bằng kéo dọc/ngang.',
  legs: 'Quads, hamstrings, glutes, calves và core; phối hợp knee-dominant với hip hinge.',
};

export function generateWeeklyProgram(profile: OnboardingProfile): WeeklyWorkout[] {
  const days = [...profile.availableDays].sort((a, b) => weekdayOrder.indexOf(a) - weekdayOrder.indexOf(b));
  const focuses = focusesForProgram(profile.selectedProgramId, days.length);
  const focusCounts = new Map<SessionFocus, number>();
  const variants = focuses.map((focus) => {
    const variant = focusCounts.get(focus) ?? 0;
    focusCounts.set(focus, variant + 1);
    return variant;
  });
  const baseExercisesBySession = balanceWeeklyVolume(
    focuses.map((focus, index) => buildSession(profile, focus, variants[index])),
    profile.goal,
    focuses,
  );
  const exercisesBySession = specializeWeeklyVolume(profile, baseExercisesBySession, focuses);
  return days.map((weekday, index) => ({
    id: `${weekday}-${focuses[index]}-${index}`, weekday, dayLabel: weekdayLabels[weekday],
    title: `${weekdayLabels[weekday]} · ${focusTitles[focuses[index]]}${focuses[index] === 'full' ? ` ${String.fromCharCode(65 + index % 3)}` : ''}`,
    focus: focuses[index], rationale: `${focusRationales[focuses[index]]}${profile.focusMuscleGroups?.length ? ` Ưu tiên ${profile.focusMuscleGroups.map((muscle) => muscleLabels[muscle]).join(' & ')}.` : ''}`,
    estimatedMinutes: profile.focusVolumeStrategy === 'extend'
      ? profile.sessionDurationMinutes
        + Math.max(0, exercisesBySession[index].reduce((sum, exercise) => sum + exercise.targetSets, 0) - baseExercisesBySession[index].reduce((sum, exercise) => sum + exercise.targetSets, 0)) * 2
        + Math.max(0, exercisesBySession[index].length - baseExercisesBySession[index].length) * 2
      : profile.sessionDurationMinutes,
    exercises: exercisesBySession[index],
  }));
}

export function generateWorkout(profile: OnboardingProfile): ExercisePlan[] { return generateWeeklyProgram(profile)[0]?.exercises ?? []; }
export function getWeeklyMuscleVolumes(program: WeeklyWorkout[], goal: OnboardingProfile['goal'], focusedMuscles: MuscleGroup[] = []) {
  return summarizeVolume(program.flatMap((workout) => workout.exercises), goal, focusedMuscles);
}

const roleLabels: Record<ExerciseRole, string> = {
  knee_dominant: 'gập gối / squat', hip_hinge: 'hip hinge', glute_direct: 'duỗi hông ưu tiên mông',
  horizontal_push: 'đẩy ngang', vertical_push: 'đẩy dọc', vertical_pull: 'kéo dọc', horizontal_pull: 'kéo ngang',
  chest_isolation: 'ngực đơn khớp', lateral_delt: 'vai giữa', rear_delt: 'vai sau', biceps: 'gập khuỷu', triceps: 'duỗi khuỷu',
  knee_extension: 'ưu tiên đùi trước', knee_flexion: 'gập gối đùi sau', calves: 'bắp chân', core: 'ổn định thân người',
};

const equipmentLabels: Partial<Record<EquipmentId, string>> = {
  bodyweight: 'Trọng lượng cơ thể', mat: 'Thảm', resistance_band: 'Dây kháng lực', pull_up_bar: 'Xà đơn',
  dumbbell: 'Tạ đơn', barbell: 'Thanh đòn', squat_rack: 'Khung squat', adjustable_bench: 'Ghế điều chỉnh',
  cable_station: 'Giàn cáp', lat_pulldown: 'Máy lat pulldown', seated_row: 'Máy seated row', chest_press: 'Máy chest press',
  shoulder_press: 'Máy shoulder press', leg_press: 'Máy leg press', leg_extension: 'Máy leg extension', leg_curl: 'Máy leg curl',
  calf_raise: 'Máy calf raise', treadmill: 'Máy chạy', stationary_bike: 'Xe đạp tại chỗ', elliptical: 'Máy elliptical',
};

const isolationRoles = new Set<ExerciseRole>(['chest_isolation', 'lateral_delt', 'rear_delt', 'biceps', 'triceps', 'knee_extension', 'knee_flexion', 'calves', 'core']);
const machineEquipment = new Set<EquipmentId>(['lat_pulldown', 'seated_row', 'chest_press', 'shoulder_press', 'leg_press', 'leg_extension', 'leg_curl', 'calf_raise']);

function candidateDifficulty(candidate: Candidate, role: ExerciseRole) {
  if (/Nordic|Pull-up|Chin-up|Pike|Bulgarian|Single-leg/.test(candidate.name)) return 4;
  if (candidate.equipment.includes('barbell') && !isolationRoles.has(role)) return 4;
  if (candidate.equipment.some((item) => machineEquipment.has(item))) return 2;
  if (isolationRoles.has(role) || candidate.equipment.length === 0) return 2;
  return 3;
}

function candidateHypertrophyScore(candidate: Candidate, role: ExerciseRole) {
  let score = 3;
  if (candidate.equipment.some((item) => machineEquipment.has(item)) || candidate.equipment.includes('cable_station') || candidate.equipment.includes('adjustable_bench')) score += 1;
  if (/Romanian|Incline|Fly|Overhead|Hip Thrust|Leg Curl|Leg Extension|Bulgarian|Nordic/.test(candidate.name)) score += 1;
  if (candidate.equipment.length === 0 && !/Push-up|Pull-up|Chin-up|Nordic/.test(candidate.name)) score -= 1;
  if (role === 'core') score = 3;
  return Math.max(1, Math.min(5, score));
}

function candidateFatigue(candidate: Candidate, role: ExerciseRole) {
  if (isolationRoles.has(role)) return 1;
  if (/Back Squat|Romanian Deadlift|Good Morning|Bent-over Row/.test(candidate.name)) return 5;
  if (candidate.equipment.some((item) => machineEquipment.has(item))) return 2;
  if (candidate.equipment.includes('barbell')) return 4;
  return 3;
}

function candidateSetup(candidate: Candidate) {
  if (candidate.equipment.length === 0 || (candidate.equipment.length === 1 && candidate.equipment[0] === 'mat')) return 1;
  if (candidate.equipment.includes('barbell') && candidate.equipment.includes('squat_rack')) return 5;
  if (candidate.equipment.includes('barbell') || candidate.equipment.length >= 2) return 4;
  if (candidate.equipment.includes('cable_station') || candidate.equipment.some((item) => machineEquipment.has(item))) return 2;
  return 2;
}

function substitutionComparator(sort: SubstitutionSort) {
  return (a: ExerciseSubstitution, b: ExerciseSubstitution) => {
    if (sort === 'hypertrophy') return b.hypertrophyScore - a.hypertrophyScore || b.overallScore - a.overallScore;
    if (sort === 'difficulty') return a.difficulty - b.difficulty || b.overallScore - a.overallScore;
    if (sort === 'low_fatigue') return a.fatigueCost - b.fatigueCost || b.overallScore - a.overallScore;
    if (sort === 'quick_setup') return a.setupCost - b.setupCost || b.overallScore - a.overallScore;
    return b.overallScore - a.overallScore;
  };
}

export function getExerciseSubstitutions(
  profile: OnboardingProfile,
  original: ExercisePlan,
  sort: SubstitutionSort = 'recommended',
  excludedNames: string[] = [],
): ExerciseSubstitution[] {
  const roleEntry = (Object.entries(exerciseLibrary) as [ExerciseRole, Candidate[]][])
    .find(([, candidates]) => candidates.some((candidate) => candidate.name === original.name));
  if (!roleEntry) return [];
  const [role, candidates] = roleEntry;
  const available = new Set(profile.equipmentIds);
  const excluded = new Set([original.name, ...excludedNames]);
  const originalPrimary = original.primaryMuscles[0];

  return candidates
    .filter((candidate) => !excluded.has(candidate.name) && candidate.primaryMuscles[0] === originalPrimary && canUse(candidate, available))
    .map((candidate) => {
      const difficulty = candidateDifficulty(candidate, role);
      const hypertrophyScore = candidateHypertrophyScore(candidate, role);
      const fatigueCost = candidateFatigue(candidate, role);
      const setupCost = candidateSetup(candidate);
      const secondaryOverlap = candidate.primaryMuscles.slice(1).filter((muscle) => original.primaryMuscles.includes(muscle)).length;
      const overallScore = 40 + hypertrophyScore * 5 + secondaryOverlap * 3 - fatigueCost * 2 - setupCost;
      const equipment = candidate.equipment.length > 0 ? candidate.equipment.map((item) => equipmentLabels[item] ?? item) : ['Không cần máy'];
      return {
        exercise: {
          name: candidate.name,
          targetSets: original.targetSets,
          repRange: candidate.repRange,
          restSeconds: evidenceBasedRest(candidate.restSeconds),
          primaryMuscles: [...candidate.primaryMuscles],
        },
        role: roleLabels[role], equipment, difficulty, hypertrophyScore, fatigueCost, setupCost, overallScore,
        reason: `Cùng vai trò ${roleLabels[role]} và cùng nhóm cơ chính ${muscleLabels[originalPrimary as MuscleGroup] ?? originalPrimary}; ${equipment.join(' + ')} đã nằm trong thiết bị bạn chọn.`,
      } satisfies ExerciseSubstitution;
    })
    .sort(substitutionComparator(sort));
}

const roleRationales: Record<ExerciseRole, string> = {
  knee_dominant: 'Mẫu gập gối chính để tạo tải có thể tăng tiến cho đùi trước và mông.',
  hip_hinge: 'Mẫu hip hinge để tập đùi sau và mông ở vai trò khác với squat.',
  glute_direct: 'Bài duỗi hông ưu tiên mông để tăng volume trực tiếp mà không biến toàn bộ phần cộng thêm thành volume đùi sau.',
  horizontal_push: 'Đẩy ngang compound cho ngực và triceps; được đặt sớm để ưu tiên hiệu suất.',
  vertical_push: 'Đẩy dọc compound cho vai và triceps, bổ sung cho đẩy ngang.',
  vertical_pull: 'Kéo dọc cho lưng và biceps, tạo hướng tải khác với row.',
  horizontal_pull: 'Kéo ngang cho lưng và biceps, cân bằng với các động tác đẩy.',
  chest_isolation: 'Bài ngực đơn khớp để bổ sung volume trực tiếp sau compound.',
  lateral_delt: 'Bài phụ trực tiếp cho vai giữa, phần không nhận đủ tải từ press ở mọi người.',
  rear_delt: 'Bài phụ cho vai sau và lưng trên sau các động tác kéo chính.',
  biceps: 'Bài gập khuỷu trực tiếp để bổ sung volume biceps ngoài các set kéo.',
  triceps: 'Bài duỗi khuỷu trực tiếp để bổ sung volume triceps ngoài các set đẩy.',
  knee_extension: 'Bài ưu tiên đùi trước để bổ sung volume sau mẫu squat/leg press.',
  knee_flexion: 'Bài gập gối trực tiếp cho hamstrings, bổ sung cho hip hinge.',
  calves: 'Bài trực tiếp cho bắp chân vì các compound chân thường không đủ volume tại đây.',
  core: 'Bài kiểm soát thân người để bổ sung core mà không thay thế các compound.',
};

export function getExerciseRationale(exercise: Pick<ExercisePlan, 'name' | 'primaryMuscles'>) {
  const entry = Object.entries(exerciseLibrary).find(([, candidates]) => candidates.some((candidate) => candidate.name === exercise.name));
  if (entry) return roleRationales[entry[0] as ExerciseRole];
  return `Bài này đóng góp volume cho ${exercise.primaryMuscles.map((muscle) => muscleLabels[muscle as MuscleGroup] ?? muscle).join(' và ')}.`;
}

const cardioLabels: Record<CardioPreference, string> = {
  none: 'Không thêm cardio theo lựa chọn hiện tại.', walking: '2–3 buổi đi bộ nhanh 20–30 phút, tăng dần theo khả năng hồi phục.',
  running: '2 buổi chạy dễ 20–30 phút; tránh tăng đồng thời cả tốc độ lẫn quãng đường.', cycling: '2–3 buổi xe đạp 20–30 phút ở mức vừa, có thể đặt sau buổi tập hoặc ngày riêng.',
  mixed: '2–3 buổi 20–30 phút, luân phiên đi bộ nhanh, chạy dễ và xe đạp.',
};
export function getCardioPlan(preference: CardioPreference) { return cardioLabels[preference]; }
