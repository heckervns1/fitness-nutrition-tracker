import type { ExercisePlan, SessionExercise } from '@/features/data/fitness-data-context';

export function substituteUnstartedExercise(
  exercises: SessionExercise[],
  exerciseId: string,
  replacement: ExercisePlan,
) {
  return exercises.map((exercise) => exercise.id !== exerciseId || exercise.sets.length > 0
    ? exercise
    : { ...replacement, id: exercise.id, sets: [] });
}
