import { generateId } from '@/domain/id';
import { getWebState, persistWebStore } from '../webStore';
import { getExerciseById } from './exerciseRepository.web';
import type {
  RoutineDetail,
  RoutineExerciseItem,
  RoutineSummary,
  SaveRoutineInput,
} from './routineRepository';

export type {
  RoutineDetail,
  RoutineExerciseItem,
  RoutineSummary,
  SaveRoutineInput,
};

export function listRoutines(): RoutineSummary[] {
  return [...getWebState().routines]
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name))
    .map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      estimated_minutes: r.estimated_minutes,
      scheduled_days: r.scheduled_days ?? [],
      sort_order: r.sort_order,
      exercise_count: r.items.length,
    }));
}

export function getRoutineWithExercises(id: string): RoutineDetail | null {
  const routine = getWebState().routines.find((r) => r.id === id);
  if (!routine) return null;

  return {
    id: routine.id,
    name: routine.name,
    description: routine.description,
    estimated_minutes: routine.estimated_minutes,
    scheduled_days: routine.scheduled_days ?? [],
    sort_order: routine.sort_order,
    items: routine.items
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((it) => {
        const ex = getExerciseById(it.exercise_id);
        return {
          ...it,
          routine_id: routine.id,
          exercise_name: ex?.name ?? it.exercise_id,
          exercise_name_es: ex?.name_es ?? it.exercise_id,
          exercise_equipment: ex?.equipment ?? null,
        };
      }),
  };
}

export function saveRoutine(input: SaveRoutineInput): string {
  const now = Date.now();
  const state = getWebState();
  const routineId = input.id && input.id !== 'new' ? input.id : generateId();
  const idx = state.routines.findIndex((r) => r.id === routineId);

  const items = input.items.map((item, sortOrder) => ({
    id: generateId(),
    exercise_id: item.exercise_id,
    sort_order: sortOrder,
    superset_group: item.superset_group ?? null,
    target_sets: item.target_sets,
    target_reps_min: item.target_reps_min,
    target_reps_max: item.target_reps_max,
    rest_seconds: item.rest_seconds,
    progression_rule: item.progression_rule,
    weight_increment_kg: item.weight_increment_kg,
    notes: item.notes ?? null,
  }));

  if (idx >= 0) {
    state.routines[idx] = {
      ...state.routines[idx],
      name: input.name.trim(),
      description: input.description?.trim() || null,
      estimated_minutes: input.estimated_minutes,
      scheduled_days: input.scheduled_days ?? [],
      updated_at: now,
      items,
    };
  } else {
    state.routines.push({
      id: routineId,
      name: input.name.trim(),
      description: input.description?.trim() || null,
      estimated_minutes: input.estimated_minutes,
      scheduled_days: input.scheduled_days ?? [],
      sort_order: 0,
      created_at: now,
      updated_at: now,
      items,
    });
  }

  persistWebStore();
  return routineId;
}

export function deleteRoutine(id: string): void {
  const state = getWebState();
  state.routines = state.routines.filter((r) => r.id !== id);
  persistWebStore();
}
