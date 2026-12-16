import { and, asc, desc, eq, gte, inArray, isNotNull, isNull, lte, ne } from 'drizzle-orm';
import type { CsvWorkoutSetRow } from '@/domain/csvExport';
import type { AnalyticsSetRecord } from '@/domain/fatigue';
import { generateId } from '@/domain/id';
import type {
  LoadInputMode,
  MovementPattern,
  MuscleRole,
  ProgressionRule,
  SetType,
  TrackingType,
} from '@/domain/types';
import { db, sqlite } from '../client';
import {
  exerciseMuscles,
  exercises,
  routineExercises,
  routines,
  workoutExercises,
  workoutSessions,
  workoutSets,
} from '../schema';

export interface ActiveSessionSummary {
  id: string;
  name: string;
  started_at: number;
  routine_id: string | null;
}

export interface WorkoutSetModel {
  id: string;
  workout_exercise_id: string;
  exercise_id: string;
  set_number: number;
  set_type: SetType;
  weight_kg: number | null;
  reps: number | null;
  rir: number | null;
  duration_seconds: number | null;
  is_completed: boolean;
  completed_at: number | null;
}

export interface WorkoutExerciseDetail {
  id: string;
  session_id: string;
  exercise_id: string;
  substituted_from_id: string | null;
  exercise_name: string;
  exercise_name_es: string;
  exercise_equipment: string | null;
  category: string;
  tracking_type: TrackingType;
  load_input_mode: LoadInputMode;
  movement_pattern: MovementPattern;
  default_rest_seconds: number;
  target_reps_min: number;
  target_reps_max: number;
  progression_rule: ProgressionRule;
  weight_increment_kg: number;
  sort_order: number;
  superset_group: string | null;
  notes: string | null;
  sets: WorkoutSetModel[];
}

export interface WorkoutSessionDetail {
  id: string;
  routine_id: string | null;
  name: string;
  started_at: number;
  finished_at: number | null;
  energy_level: number | null;
  available_minutes: number | null;
  notes: string | null;
  items: WorkoutExerciseDetail[];
}

export interface StartRoutineSessionOptions {
  energyLevel?: number | null;
  availableMinutes?: number | null;
  adaptedItems?: {
    exercise_id: string;
    target_sets: number;
    rest_seconds: number;
    omittedByTime?: boolean;
  }[];
}

export function getActiveSession(): ActiveSessionSummary | null {
  const row = db
    .select({
      id: workoutSessions.id,
      name: workoutSessions.name,
      started_at: workoutSessions.started_at,
      routine_id: workoutSessions.routine_id,
    })
    .from(workoutSessions)
    .where(isNull(workoutSessions.finished_at))
    .orderBy(desc(workoutSessions.started_at))
    .get();

  return row ?? null;
}

export function getLastCompletedSetsByExercise(
  exerciseId: string,
  excludeSessionId?: string
): WorkoutSetModel[] {
  const recentSet = db
    .select({
      workout_exercise_id: workoutSets.workout_exercise_id,
      session_id: workoutExercises.session_id,
    })
    .from(workoutSets)
    .innerJoin(
      workoutExercises,
      eq(workoutSets.workout_exercise_id, workoutExercises.id)
    )
    .innerJoin(
      workoutSessions,
      eq(workoutExercises.session_id, workoutSessions.id)
    )
    .where(
      excludeSessionId
        ? and(
            eq(workoutSets.exercise_id, exerciseId),
            eq(workoutSets.is_completed, 1),
            isNotNull(workoutSessions.finished_at),
            ne(workoutSessions.id, excludeSessionId)
          )
        : and(
            eq(workoutSets.exercise_id, exerciseId),
            eq(workoutSets.is_completed, 1),
            isNotNull(workoutSessions.finished_at)
          )
    )
    .orderBy(desc(workoutSets.completed_at))
    .get();

  if (!recentSet) return [];

  const rows = db
    .select()
    .from(workoutSets)
    .where(
      and(
        eq(workoutSets.workout_exercise_id, recentSet.workout_exercise_id),
        eq(workoutSets.is_completed, 1)
      )
    )
    .orderBy(asc(workoutSets.set_number))
    .all();

  return rows.map((r) => ({
    ...r,
    set_type: r.set_type as SetType,
    is_completed: r.is_completed === 1,
  }));
}

export function getRecentWorkingSessionsByExercise(
  exerciseId: string,
  limitSessions = 2,
  excludeSessionId?: string
): WorkoutSetModel[][] {
  const recentBlocks = db
    .select({
      workout_exercise_id: workoutExercises.id,
      finished_at: workoutSessions.finished_at,
    })
    .from(workoutExercises)
    .innerJoin(
      workoutSessions,
      eq(workoutExercises.session_id, workoutSessions.id)
    )
    .where(
      excludeSessionId
        ? and(
            eq(workoutExercises.exercise_id, exerciseId),
            isNotNull(workoutSessions.finished_at),
            ne(workoutSessions.id, excludeSessionId)
          )
        : and(
            eq(workoutExercises.exercise_id, exerciseId),
            isNotNull(workoutSessions.finished_at)
          )
    )
    .orderBy(desc(workoutSessions.finished_at))
    .limit(limitSessions * 2)
    .all();

  const out: WorkoutSetModel[][] = [];
  for (const blk of recentBlocks) {
    if (out.length >= limitSessions) break;
    const rows = db
      .select()
      .from(workoutSets)
      .where(
        and(
          eq(workoutSets.workout_exercise_id, blk.workout_exercise_id),
          eq(workoutSets.is_completed, 1),
          eq(workoutSets.set_type, 'working')
        )
      )
      .orderBy(asc(workoutSets.set_number))
      .all();

    if (rows.length > 0) {
      out.push(
        rows.map((r) => ({
          ...r,
          set_type: r.set_type as SetType,
          is_completed: true,
        }))
      );
    }
  }
  return out;
}

export function startFreeSession(name = 'Entrenamiento libre'): string {
  const sessionId = generateId();
  db.insert(workoutSessions)
    .values({
      id: sessionId,
      routine_id: null,
      name,
      started_at: Date.now(),
      finished_at: null,
    })
    .run();
  return sessionId;
}

export function startSessionFromRoutine(
  routineId: string,
  options?: StartRoutineSessionOptions
): string {
  const routine = db
    .select()
    .from(routines)
    .where(eq(routines.id, routineId))
    .get();
  if (!routine) {
    return startFreeSession();
  }

  const rItems = db
    .select()
    .from(routineExercises)
    .where(eq(routineExercises.routine_id, routineId))
    .orderBy(asc(routineExercises.sort_order))
    .all();

  const adaptedByExId = new Map(
    (options?.adaptedItems ?? []).map((a) => [a.exercise_id, a])
  );

  const sessionId = generateId();

  sqlite.withTransactionSync(() => {
    db.insert(workoutSessions)
      .values({
        id: sessionId,
        routine_id: routine.id,
        name: routine.name,
        started_at: Date.now(),
        finished_at: null,
        energy_level: options?.energyLevel ?? null,
        available_minutes: options?.availableMinutes ?? null,
      })
      .run();

    let orderIdx = 0;
    for (const item of rItems) {
      const adapted = adaptedByExId.get(item.exercise_id);
      if (adapted?.omittedByTime) continue;

      const exMeta = db
        .select({ tracking_type: exercises.tracking_type })
        .from(exercises)
        .where(eq(exercises.id, item.exercise_id))
        .get();
      const isDuration = exMeta?.tracking_type === 'duration';

      const weId = generateId();
      db.insert(workoutExercises)
        .values({
          id: weId,
          session_id: sessionId,
          exercise_id: item.exercise_id,
          substituted_from_id: null,
          sort_order: orderIdx++,
          superset_group: item.superset_group ?? null,
          notes: item.notes ?? null,
        })
        .run();

      const prevSets = getLastCompletedSetsByExercise(item.exercise_id, sessionId);
      const count = Math.max(1, adapted?.target_sets ?? item.target_sets);
      for (let i = 0; i < count; i++) {
        const prev = prevSets[i] ?? prevSets[prevSets.length - 1];
        db.insert(workoutSets)
          .values({
            id: generateId(),
            workout_exercise_id: weId,
            exercise_id: item.exercise_id,
            set_number: i + 1,
            set_type: 'working',
            weight_kg: isDuration ? null : (prev?.weight_kg ?? null),
            reps: isDuration ? null : (prev?.reps ?? item.target_reps_min),
            rir: prev?.rir ?? 2,
            duration_seconds: isDuration
              ? (prev?.duration_seconds ?? item.target_reps_min)
              : (prev?.duration_seconds ?? null),
            is_completed: 0,
            completed_at: null,
          })
          .run();
      }
    }
  });

  return sessionId;
}

export function getSessionDetail(sessionId: string): WorkoutSessionDetail | null {
  const session = db
    .select()
    .from(workoutSessions)
    .where(eq(workoutSessions.id, sessionId))
    .get();
  if (!session) return null;

  const routineTemplates = session.routine_id
    ? db
        .select()
        .from(routineExercises)
        .where(eq(routineExercises.routine_id, session.routine_id))
        .all()
    : [];
  const templateByExId = new Map(routineTemplates.map((r) => [r.exercise_id, r]));

  const items = db
    .select({
      id: workoutExercises.id,
      session_id: workoutExercises.session_id,
      exercise_id: workoutExercises.exercise_id,
      substituted_from_id: workoutExercises.substituted_from_id,
      exercise_name: exercises.name,
      exercise_name_es: exercises.name_es,
      exercise_equipment: exercises.equipment,
      category: exercises.category,
      tracking_type: exercises.tracking_type,
      load_input_mode: exercises.load_input_mode,
      movement_pattern: exercises.movement_pattern,
      default_rest_seconds: exercises.default_rest_seconds,
      default_weight_increment_kg: exercises.default_weight_increment_kg,
      sort_order: workoutExercises.sort_order,
      superset_group: workoutExercises.superset_group,
      notes: workoutExercises.notes,
    })
    .from(workoutExercises)
    .innerJoin(exercises, eq(workoutExercises.exercise_id, exercises.id))
    .where(eq(workoutExercises.session_id, sessionId))
    .orderBy(asc(workoutExercises.sort_order))
    .all();

  const detailedItems: WorkoutExerciseDetail[] = items.map((item) => {
    const sets = db
      .select()
      .from(workoutSets)
      .where(eq(workoutSets.workout_exercise_id, item.id))
      .orderBy(asc(workoutSets.set_number))
      .all();

    const tpl = templateByExId.get(item.exercise_id);
    const tracking = item.tracking_type as TrackingType;
    const baseRest = tpl?.rest_seconds ?? item.default_rest_seconds;
    const energyRestDelta =
      tracking === 'duration' || item.category === 'cardio'
        ? 0
        : session.energy_level === 1
          ? 30
          : session.energy_level === 2
            ? 15
            : 0;

    return {
      id: item.id,
      session_id: item.session_id,
      exercise_id: item.exercise_id,
      substituted_from_id: item.substituted_from_id ?? null,
      exercise_name: item.exercise_name,
      exercise_name_es: item.exercise_name_es,
      exercise_equipment: item.exercise_equipment,
      category: item.category,
      tracking_type: tracking,
      load_input_mode: item.load_input_mode as LoadInputMode,
      movement_pattern: item.movement_pattern as MovementPattern,
      default_rest_seconds: baseRest + energyRestDelta,
      target_reps_min: tpl?.target_reps_min ?? 8,
      target_reps_max: tpl?.target_reps_max ?? 12,
      progression_rule:
        (tpl?.progression_rule as ProgressionRule) ??
        (tracking === 'duration' ? 'none' : 'double'),
      weight_increment_kg:
        tpl?.weight_increment_kg ?? item.default_weight_increment_kg,
      sort_order: item.sort_order,
      superset_group: item.superset_group ?? null,
      notes: item.notes ?? null,
      sets: sets.map((s) => ({
        ...s,
        set_type: s.set_type as SetType,
        is_completed: s.is_completed === 1,
      })),
    };
  });

  return {
    id: session.id,
    routine_id: session.routine_id ?? null,
    name: session.name,
    started_at: session.started_at,
    finished_at: session.finished_at ?? null,
    energy_level: session.energy_level ?? null,
    available_minutes: session.available_minutes ?? null,
    notes: session.notes ?? null,
    items: detailedItems,
  };
}

export function substituteExerciseInSession(
  workoutExerciseId: string,
  newExerciseId: string,
  updateRoutineToo = false
): void {
  const we = db
    .select()
    .from(workoutExercises)
    .where(eq(workoutExercises.id, workoutExerciseId))
    .get();
  if (!we) return;

  const session = db
    .select()
    .from(workoutSessions)
    .where(eq(workoutSessions.id, we.session_id))
    .get();

  const prevSets = getLastCompletedSetsByExercise(newExerciseId, we.session_id);

  sqlite.withTransactionSync(() => {
    db.update(workoutExercises)
      .set({
        exercise_id: newExerciseId,
        substituted_from_id: we.substituted_from_id ?? we.exercise_id,
      })
      .where(eq(workoutExercises.id, workoutExerciseId))
      .run();

    const currentSets = db
      .select()
      .from(workoutSets)
      .where(eq(workoutSets.workout_exercise_id, workoutExerciseId))
      .orderBy(asc(workoutSets.set_number))
      .all();

    currentSets.forEach((st, idx) => {
      if (st.is_completed === 1) return;
      const p = prevSets[idx] ?? prevSets[prevSets.length - 1];
      db.update(workoutSets)
        .set({
          exercise_id: newExerciseId,
          weight_kg: p?.weight_kg ?? null,
          reps: p?.reps ?? st.reps,
          rir: p?.rir ?? st.rir,
          duration_seconds: p?.duration_seconds ?? st.duration_seconds,
        })
        .where(eq(workoutSets.id, st.id))
        .run();
    });

    if (updateRoutineToo && session?.routine_id) {
      db.update(routineExercises)
        .set({ exercise_id: newExerciseId })
        .where(
          and(
            eq(routineExercises.routine_id, session.routine_id),
            eq(routineExercises.exercise_id, we.exercise_id)
          )
        )
        .run();
    }
  });
}

export function addExerciseToSession(sessionId: string, exerciseId: string): string {
  const existing = db
    .select({ sort_order: workoutExercises.sort_order })
    .from(workoutExercises)
    .where(eq(workoutExercises.session_id, sessionId))
    .all();

  const nextOrder = existing.length;
  const weId = generateId();
  const prevSets = getLastCompletedSetsByExercise(exerciseId, sessionId);
  const firstPrev = prevSets[0];

  sqlite.withTransactionSync(() => {
    db.insert(workoutExercises)
      .values({
        id: weId,
        session_id: sessionId,
        exercise_id: exerciseId,
        substituted_from_id: null,
        sort_order: nextOrder,
      })
      .run();

    db.insert(workoutSets)
      .values({
        id: generateId(),
        workout_exercise_id: weId,
        exercise_id: exerciseId,
        set_number: 1,
        set_type: 'working',
        weight_kg: firstPrev?.weight_kg ?? null,
        reps: firstPrev?.reps ?? 10,
        rir: firstPrev?.rir ?? 2,
        duration_seconds: firstPrev?.duration_seconds ?? 45,
        is_completed: 0,
        completed_at: null,
      })
      .run();
  });

  return weId;
}

export function removeExerciseFromSession(workoutExerciseId: string): void {
  db.delete(workoutExercises).where(eq(workoutExercises.id, workoutExerciseId)).run();
}

export function addSet(workoutExerciseId: string, exerciseId: string): void {
  const existing = db
    .select()
    .from(workoutSets)
    .where(eq(workoutSets.workout_exercise_id, workoutExerciseId))
    .orderBy(asc(workoutSets.set_number))
    .all();

  const last = existing[existing.length - 1];
  db.insert(workoutSets)
    .values({
      id: generateId(),
      workout_exercise_id: workoutExerciseId,
      exercise_id: exerciseId,
      set_number: existing.length + 1,
      set_type: 'working',
      weight_kg: last?.weight_kg ?? null,
      reps: last?.reps ?? 10,
      rir: last?.rir ?? 2,
      duration_seconds: last?.duration_seconds ?? 45,
      is_completed: 0,
      completed_at: null,
    })
    .run();
}

export function updateSet(
  setId: string,
  patch: Partial<{
    set_type: SetType;
    weight_kg: number | null;
    reps: number | null;
    rir: number | null;
    duration_seconds: number | null;
    is_completed: boolean;
    completed_at: number | null;
  }>
): void {
  const values: Record<string, unknown> = {};
  if (patch.set_type !== undefined) values.set_type = patch.set_type;
  if (patch.weight_kg !== undefined) values.weight_kg = patch.weight_kg;
  if (patch.reps !== undefined) values.reps = patch.reps;
  if (patch.rir !== undefined) values.rir = patch.rir;
  if (patch.duration_seconds !== undefined) values.duration_seconds = patch.duration_seconds;
  if (patch.is_completed !== undefined) values.is_completed = patch.is_completed ? 1 : 0;
  if (patch.completed_at !== undefined) values.completed_at = patch.completed_at;

  if (Object.keys(values).length > 0) {
    db.update(workoutSets).set(values).where(eq(workoutSets.id, setId)).run();
  }
}

export function deleteSet(setId: string): void {
  const target = db
    .select({ workout_exercise_id: workoutSets.workout_exercise_id })
    .from(workoutSets)
    .where(eq(workoutSets.id, setId))
    .get();

  sqlite.withTransactionSync(() => {
    db.delete(workoutSets).where(eq(workoutSets.id, setId)).run();
    if (!target) return;
    const remaining = db
      .select({ id: workoutSets.id })
      .from(workoutSets)
      .where(eq(workoutSets.workout_exercise_id, target.workout_exercise_id))
      .orderBy(asc(workoutSets.set_number))
      .all();
    remaining.forEach((st, idx) => {
      db.update(workoutSets)
        .set({ set_number: idx + 1 })
        .where(eq(workoutSets.id, st.id))
        .run();
    });
  });
}

export function finishSession(sessionId: string, notes?: string): void {
  db.update(workoutSessions)
    .set({
      finished_at: Date.now(),
      notes: notes ?? null,
    })
    .where(eq(workoutSessions.id, sessionId))
    .run();
}

export function discardSession(sessionId: string): void {
  db.delete(workoutSessions).where(eq(workoutSessions.id, sessionId)).run();
}

export interface CompletedSessionSummary {
  id: string;
  name: string;
  started_at: number;
  finished_at: number;
  completed_sets: number;
}

export function listCompletedSessions(limit = 30): CompletedSessionSummary[] {
  const sessions = db
    .select()
    .from(workoutSessions)
    .where(isNotNull(workoutSessions.finished_at))
    .orderBy(desc(workoutSessions.finished_at))
    .limit(limit)
    .all();

  if (sessions.length === 0) return [];

  const sessionIds = sessions.map((s) => s.id);
  const completedRows = db
    .select({ session_id: workoutExercises.session_id })
    .from(workoutSets)
    .innerJoin(
      workoutExercises,
      eq(workoutSets.workout_exercise_id, workoutExercises.id)
    )
    .where(
      and(
        inArray(workoutExercises.session_id, sessionIds),
        eq(workoutSets.is_completed, 1)
      )
    )
    .all();

  const counts = new Map<string, number>();
  for (const r of completedRows) {
    counts.set(r.session_id, (counts.get(r.session_id) ?? 0) + 1);
  }

  return sessions.map((s) => ({
    id: s.id,
    name: s.name,
    started_at: s.started_at,
    finished_at: s.finished_at as number,
    completed_sets: counts.get(s.id) ?? 0,
  }));
}

export interface CalendarSessionItem {
  id: string;
  name: string;
  started_at: number;
  finished_at: number;
  completed_sets: number;
  cardio_minutes: number;
  has_strength: boolean;
}

export function listSessionsInRange(
  startMs: number,
  endMs: number
): CalendarSessionItem[] {
  const sessions = db
    .select()
    .from(workoutSessions)
    .where(
      and(
        isNotNull(workoutSessions.finished_at),
        gte(workoutSessions.finished_at, startMs),
        lte(workoutSessions.finished_at, endMs)
      )
    )
    .orderBy(desc(workoutSessions.finished_at))
    .all();

  return sessions.map((s) => {
    const sets = db
      .select({
        category: exercises.category,
        duration_seconds: workoutSets.duration_seconds,
      })
      .from(workoutSets)
      .innerJoin(
        workoutExercises,
        eq(workoutSets.workout_exercise_id, workoutExercises.id)
      )
      .innerJoin(exercises, eq(workoutSets.exercise_id, exercises.id))
      .where(
        and(
          eq(workoutExercises.session_id, s.id),
          eq(workoutSets.is_completed, 1)
        )
      )
      .all();

    let cardioSeconds = 0;
    let hasStrength = false;
    for (const st of sets) {
      if (st.category === 'cardio') {
        cardioSeconds += st.duration_seconds ?? 0;
      } else {
        hasStrength = true;
      }
    }

    return {
      id: s.id,
      name: s.name,
      started_at: s.started_at,
      finished_at: s.finished_at as number,
      completed_sets: sets.length,
      cardio_minutes: Math.round(cardioSeconds / 60),
      has_strength: hasStrength,
    };
  });
}

export interface ExerciseHistoryEntry {
  session_id: string;
  session_name: string;
  completed_at: number;
  weight_kg: number | null;
  reps: number | null;
  duration_seconds: number | null;
  set_type: SetType;
}

export function getExerciseHistory(
  exerciseId: string,
  limit = 20
): ExerciseHistoryEntry[] {
  const rows = db
    .select({
      session_id: workoutSessions.id,
      session_name: workoutSessions.name,
      completed_at: workoutSets.completed_at,
      weight_kg: workoutSets.weight_kg,
      reps: workoutSets.reps,
      duration_seconds: workoutSets.duration_seconds,
      set_type: workoutSets.set_type,
    })
    .from(workoutSets)
    .innerJoin(
      workoutExercises,
      eq(workoutSets.workout_exercise_id, workoutExercises.id)
    )
    .innerJoin(
      workoutSessions,
      eq(workoutExercises.session_id, workoutSessions.id)
    )
    .where(
      and(
        eq(workoutSets.exercise_id, exerciseId),
        eq(workoutSets.is_completed, 1),
        isNotNull(workoutSessions.finished_at)
      )
    )
    .orderBy(desc(workoutSets.completed_at))
    .limit(limit)
    .all();

  return rows
    .filter((r) => r.completed_at !== null)
    .map((r) => ({
      ...r,
      completed_at: r.completed_at as number,
      set_type: r.set_type as SetType,
    }));
}

export function listCompletedSetsForAnalytics(
  sinceMs: number
): AnalyticsSetRecord[] {
  const rows = db
    .select({
      completed_at: workoutSets.completed_at,
      set_type: workoutSets.set_type,
      rir: workoutSets.rir,
      exercise_id: workoutSets.exercise_id,
      exercise_name_es: exercises.name_es,
      category: exercises.category,
      tracking_type: exercises.tracking_type,
      fatigue_multiplier: exercises.fatigue_multiplier,
    })
    .from(workoutSets)
    .innerJoin(
      workoutExercises,
      eq(workoutSets.workout_exercise_id, workoutExercises.id)
    )
    .innerJoin(
      workoutSessions,
      eq(workoutExercises.session_id, workoutSessions.id)
    )
    .innerJoin(exercises, eq(workoutSets.exercise_id, exercises.id))
    .where(
      and(
        eq(workoutSets.is_completed, 1),
        isNotNull(workoutSets.completed_at),
        gte(workoutSets.completed_at, sinceMs),
        isNotNull(workoutSessions.finished_at)
      )
    )
    .all();

  const emRows = db.select().from(exerciseMuscles).all();
  const musclesByExId = new Map<
    string,
    { muscle_id: string; role: MuscleRole; activation_factor: number }[]
  >();
  for (const em of emRows) {
    const arr = musclesByExId.get(em.exercise_id) ?? [];
    arr.push({
      muscle_id: em.muscle_id,
      role: em.role as MuscleRole,
      activation_factor: em.activation_factor,
    });
    musclesByExId.set(em.exercise_id, arr);
  }

  return rows
    .filter((r) => r.completed_at !== null)
    .map((r) => ({
      completed_at: r.completed_at as number,
      set_type: r.set_type as SetType,
      rir: r.rir,
      exercise_id: r.exercise_id,
      exercise_name_es: r.exercise_name_es,
      category: r.category,
      tracking_type: r.tracking_type as TrackingType,
      fatigue_multiplier: r.fatigue_multiplier,
      muscles: musclesByExId.get(r.exercise_id) ?? [],
    }));
}

export function listRecentSessionEnergyLevels(limit = 5): (number | null)[] {
  const rows = db
    .select({ energy_level: workoutSessions.energy_level })
    .from(workoutSessions)
    .where(isNotNull(workoutSessions.finished_at))
    .orderBy(desc(workoutSessions.finished_at))
    .limit(limit)
    .all();
  return rows.map((r) => r.energy_level ?? null);
}

export function countStagnatedLinearExercises(): number {
  const linearItems = db
    .select({
      exercise_id: routineExercises.exercise_id,
      target_reps_min: routineExercises.target_reps_min,
    })
    .from(routineExercises)
    .where(eq(routineExercises.progression_rule, 'linear'))
    .all();

  const seen = new Set<string>();
  let stagnated = 0;

  for (const item of linearItems) {
    if (seen.has(item.exercise_id)) continue;
    seen.add(item.exercise_id);

    const recent = getRecentWorkingSessionsByExercise(item.exercise_id, 2);
    if (recent.length < 2) continue;
    const missed0 = recent[0].some((s) => (s.reps ?? 0) < item.target_reps_min);
    const missed1 = recent[1].some((s) => (s.reps ?? 0) < item.target_reps_min);
    if (missed0 && missed1) stagnated++;
  }

  return stagnated;
}

export function updateWorkoutExerciseSupersetGroups(
  updates: { id: string; superset_group: string | null }[]
): void {
  if (updates.length === 0) return;
  sqlite.withTransactionSync(() => {
    for (const u of updates) {
      db.update(workoutExercises)
        .set({ superset_group: u.superset_group })
        .where(eq(workoutExercises.id, u.id))
        .run();
    }
  });
}

export function listCompletedSetsForCsvExport(
  bodyweightKg: number | null = null
): CsvWorkoutSetRow[] {
  const rows = db
    .select({
      completed_at: workoutSets.completed_at,
      session_name: workoutSessions.name,
      session_bodyweight_kg: workoutSessions.bodyweight_kg,
      exercise_name: exercises.name,
      exercise_name_es: exercises.name_es,
      set_number: workoutSets.set_number,
      set_type: workoutSets.set_type,
      tracking_type: exercises.tracking_type,
      weight_kg: workoutSets.weight_kg,
      reps: workoutSets.reps,
      rir: workoutSets.rir,
      duration_seconds: workoutSets.duration_seconds,
    })
    .from(workoutSets)
    .innerJoin(
      workoutExercises,
      eq(workoutSets.workout_exercise_id, workoutExercises.id)
    )
    .innerJoin(
      workoutSessions,
      eq(workoutExercises.session_id, workoutSessions.id)
    )
    .innerJoin(exercises, eq(workoutSets.exercise_id, exercises.id))
    .where(
      and(
        eq(workoutSets.is_completed, 1),
        isNotNull(workoutSets.completed_at),
        isNotNull(workoutSessions.finished_at)
      )
    )
    .all();

  return rows
    .filter((r) => r.completed_at !== null)
    .map((r) => ({
      completed_at: r.completed_at as number,
      session_name: r.session_name,
      exercise_name: r.exercise_name,
      exercise_name_es: r.exercise_name_es,
      set_number: r.set_number,
      set_type: r.set_type as SetType,
      tracking_type: r.tracking_type as TrackingType,
      weight_kg: r.weight_kg,
      reps: r.reps,
      rir: r.rir,
      duration_seconds: r.duration_seconds,
      bodyweight_kg: r.session_bodyweight_kg ?? bodyweightKg,
    }));
}
