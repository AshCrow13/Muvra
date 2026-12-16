import { asc, eq } from 'drizzle-orm';
import { generateId } from '@/domain/id';
import type { ProgressionRule } from '@/domain/types';
import { db, sqlite } from '../client';
import { exercises, routineExercises, routines } from '../schema';

export interface RoutineSummary {
  id: string;
  name: string;
  description: string | null;
  estimated_minutes: number;
  scheduled_days: number[];
  sort_order: number;
  exercise_count: number;
}

export interface RoutineExerciseItem {
  id: string;
  routine_id: string;
  exercise_id: string;
  exercise_name: string;
  exercise_name_es: string;
  exercise_equipment: string | null;
  sort_order: number;
  superset_group: string | null;
  target_sets: number;
  target_reps_min: number;
  target_reps_max: number;
  rest_seconds: number;
  progression_rule: ProgressionRule;
  weight_increment_kg: number;
  notes: string | null;
}

export interface RoutineDetail {
  id: string;
  name: string;
  description: string | null;
  estimated_minutes: number;
  scheduled_days: number[];
  sort_order: number;
  items: RoutineExerciseItem[];
}

function parseScheduledDays(raw: string): number[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 7);
    }
  } catch {
    // ignore
  }
  return [];
}

export function listRoutines(): RoutineSummary[] {
  const allRoutines = db
    .select()
    .from(routines)
    .orderBy(asc(routines.sort_order), asc(routines.name))
    .all();

  const allItems = db
    .select({ routine_id: routineExercises.routine_id })
    .from(routineExercises)
    .all();

  const counts = new Map<string, number>();
  for (const item of allItems) {
    counts.set(item.routine_id, (counts.get(item.routine_id) ?? 0) + 1);
  }

  return allRoutines.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description ?? null,
    estimated_minutes: r.estimated_minutes,
    scheduled_days: parseScheduledDays(r.scheduled_days),
    sort_order: r.sort_order,
    exercise_count: counts.get(r.id) ?? 0,
  }));
}

export function getRoutineWithExercises(id: string): RoutineDetail | null {
  const routine = db.select().from(routines).where(eq(routines.id, id)).get();
  if (!routine) return null;

  const items = db
    .select({
      id: routineExercises.id,
      routine_id: routineExercises.routine_id,
      exercise_id: routineExercises.exercise_id,
      exercise_name: exercises.name,
      exercise_name_es: exercises.name_es,
      exercise_equipment: exercises.equipment,
      sort_order: routineExercises.sort_order,
      superset_group: routineExercises.superset_group,
      target_sets: routineExercises.target_sets,
      target_reps_min: routineExercises.target_reps_min,
      target_reps_max: routineExercises.target_reps_max,
      rest_seconds: routineExercises.rest_seconds,
      progression_rule: routineExercises.progression_rule,
      weight_increment_kg: routineExercises.weight_increment_kg,
      notes: routineExercises.notes,
    })
    .from(routineExercises)
    .innerJoin(exercises, eq(routineExercises.exercise_id, exercises.id))
    .where(eq(routineExercises.routine_id, id))
    .orderBy(asc(routineExercises.sort_order))
    .all();

  return {
    id: routine.id,
    name: routine.name,
    description: routine.description ?? null,
    estimated_minutes: routine.estimated_minutes,
    scheduled_days: parseScheduledDays(routine.scheduled_days),
    sort_order: routine.sort_order,
    items: items.map((it) => ({
      ...it,
      superset_group: it.superset_group ?? null,
      progression_rule: it.progression_rule as ProgressionRule,
      notes: it.notes ?? null,
    })),
  };
}

export interface SaveRoutineInput {
  id?: string;
  name: string;
  description?: string | null;
  estimated_minutes: number;
  scheduled_days?: number[];
  items: {
    exercise_id: string;
    superset_group?: string | null;
    target_sets: number;
    target_reps_min: number;
    target_reps_max: number;
    rest_seconds: number;
    progression_rule: ProgressionRule;
    weight_increment_kg: number;
    notes?: string | null;
  }[];
}

export function saveRoutine(input: SaveRoutineInput): string {
  const now = Date.now();
  const routineId = input.id && input.id !== 'new' ? input.id : generateId();

  sqlite.withTransactionSync(() => {
    const existing = db
      .select({ id: routines.id })
      .from(routines)
      .where(eq(routines.id, routineId))
      .get();

    if (existing) {
      db.update(routines)
        .set({
          name: input.name.trim(),
          description: input.description?.trim() || null,
          estimated_minutes: input.estimated_minutes,
          scheduled_days: JSON.stringify(input.scheduled_days ?? []),
          updated_at: now,
        })
        .where(eq(routines.id, routineId))
        .run();
      db.delete(routineExercises)
        .where(eq(routineExercises.routine_id, routineId))
        .run();
    } else {
      db.insert(routines)
        .values({
          id: routineId,
          name: input.name.trim(),
          description: input.description?.trim() || null,
          estimated_minutes: input.estimated_minutes,
          scheduled_days: JSON.stringify(input.scheduled_days ?? []),
          sort_order: 0,
          created_at: now,
          updated_at: now,
        })
        .run();
    }

    input.items.forEach((item, index) => {
      db.insert(routineExercises)
        .values({
          id: generateId(),
          routine_id: routineId,
          exercise_id: item.exercise_id,
          sort_order: index,
          superset_group: item.superset_group ?? null,
          target_sets: item.target_sets,
          target_reps_min: item.target_reps_min,
          target_reps_max: item.target_reps_max,
          rest_seconds: item.rest_seconds,
          progression_rule: item.progression_rule,
          weight_increment_kg: item.weight_increment_kg,
          notes: item.notes ?? null,
        })
        .run();
    });
  });

  return routineId;
}

export function deleteRoutine(id: string): void {
  db.delete(routines).where(eq(routines.id, id)).run();
}
