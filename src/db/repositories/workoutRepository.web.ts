import type { CsvWorkoutSetRow } from '@/domain/csvExport';
import type { AnalyticsSetRecord } from '@/domain/fatigue';
import { generateId } from '@/domain/id';
import type { ProgressionRule, SetType, TrackingType } from '@/domain/types';
import { getWebState, persistWebStore } from '../webStore';
import { getExerciseById } from './exerciseRepository.web';
import type {
  ActiveSessionSummary,
  CalendarSessionItem,
  CompletedSessionSummary,
  ExerciseHistoryEntry,
  StartRoutineSessionOptions,
  WorkoutExerciseDetail,
  WorkoutSessionDetail,
  WorkoutSetModel,
} from './workoutRepository';

export type {
  ActiveSessionSummary,
  CalendarSessionItem,
  CompletedSessionSummary,
  ExerciseHistoryEntry,
  StartRoutineSessionOptions,
  WorkoutExerciseDetail,
  WorkoutSessionDetail,
  WorkoutSetModel,
};

export function getActiveSession(): ActiveSessionSummary | null {
  const active = getWebState()
    .sessions.filter((s) => s.finished_at === null)
    .sort((a, b) => b.started_at - a.started_at)[0];
  if (!active) return null;
  return {
    id: active.id,
    name: active.name,
    started_at: active.started_at,
    routine_id: active.routine_id,
  };
}

export function getLastCompletedSetsByExercise(
  exerciseId: string,
  excludeSessionId?: string
): WorkoutSetModel[] {
  const completedSessions = getWebState()
    .sessions.filter(
      (s) => s.finished_at !== null && s.id !== excludeSessionId
    )
    .sort((a, b) => (b.finished_at ?? 0) - (a.finished_at ?? 0));

  for (const s of completedSessions) {
    for (const item of s.items) {
      if (item.exercise_id === exerciseId) {
        const done = item.sets.filter((st) => st.is_completed);
        if (done.length > 0) return done.map((d) => ({ ...d }));
      }
    }
  }
  return [];
}

export function getRecentWorkingSessionsByExercise(
  exerciseId: string,
  limitSessions = 2,
  excludeSessionId?: string
): WorkoutSetModel[][] {
  const completedSessions = getWebState()
    .sessions.filter(
      (s) => s.finished_at !== null && s.id !== excludeSessionId
    )
    .sort((a, b) => (b.finished_at ?? 0) - (a.finished_at ?? 0));

  const out: WorkoutSetModel[][] = [];
  for (const s of completedSessions) {
    if (out.length >= limitSessions) break;
    for (const item of s.items) {
      if (item.exercise_id === exerciseId) {
        const workingDone = item.sets.filter(
          (st) => st.is_completed && st.set_type === 'working'
        );
        if (workingDone.length > 0) {
          out.push(workingDone.map((d) => ({ ...d })));
          break;
        }
      }
    }
  }
  return out;
}

export function startFreeSession(name = 'Entrenamiento libre'): string {
  const sessionId = generateId();
  getWebState().sessions.push({
    id: sessionId,
    routine_id: null,
    name,
    started_at: Date.now(),
    finished_at: null,
    energy_level: null,
    available_minutes: null,
    notes: null,
    items: [],
  });
  persistWebStore();
  return sessionId;
}

export function startSessionFromRoutine(
  routineId: string,
  options?: StartRoutineSessionOptions
): string {
  const state = getWebState();
  const routine = state.routines.find((r) => r.id === routineId);
  if (!routine) return startFreeSession();

  const adaptedByExId = new Map(
    (options?.adaptedItems ?? []).map((a) => [a.exercise_id, a])
  );

  const sessionId = generateId();
  let orderIdx = 0;
  const items = routine.items
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .filter((item) => !adaptedByExId.get(item.exercise_id)?.omittedByTime)
    .map((item) => {
      const exMeta = getExerciseById(item.exercise_id);
      const isDuration = exMeta?.tracking_type === 'duration';
      const weId = generateId();
      const prev = getLastCompletedSetsByExercise(item.exercise_id, sessionId);
      const adapted = adaptedByExId.get(item.exercise_id);
      const count = Math.max(1, adapted?.target_sets ?? item.target_sets);
      const sets: WorkoutSetModel[] = [];
      for (let i = 0; i < count; i++) {
        const p = prev[i] ?? prev[prev.length - 1];
        sets.push({
          id: generateId(),
          workout_exercise_id: weId,
          exercise_id: item.exercise_id,
          set_number: i + 1,
          set_type: 'working',
          weight_kg: isDuration ? null : (p?.weight_kg ?? null),
          reps: isDuration ? null : (p?.reps ?? item.target_reps_min),
          rir: p?.rir ?? 2,
          duration_seconds: isDuration
            ? (p?.duration_seconds ?? item.target_reps_min)
            : (p?.duration_seconds ?? null),
          is_completed: false,
          completed_at: null,
        });
      }
      return {
        id: weId,
        session_id: sessionId,
        exercise_id: item.exercise_id,
        substituted_from_id: null,
        sort_order: orderIdx++,
        superset_group: item.superset_group,
        notes: item.notes,
        sets,
      };
    });

  state.sessions.push({
    id: sessionId,
    routine_id: routine.id,
    name: routine.name,
    started_at: Date.now(),
    finished_at: null,
    energy_level: options?.energyLevel ?? null,
    available_minutes: options?.availableMinutes ?? null,
    notes: null,
    items,
  });
  persistWebStore();
  return sessionId;
}

export function getSessionDetail(sessionId: string): WorkoutSessionDetail | null {
  const state = getWebState();
  const s = state.sessions.find((x) => x.id === sessionId);
  if (!s) return null;

  const routine = s.routine_id
    ? state.routines.find((r) => r.id === s.routine_id)
    : null;
  const tplByExId = new Map(
    (routine?.items ?? []).map((it) => [it.exercise_id, it])
  );

  return {
    id: s.id,
    routine_id: s.routine_id,
    name: s.name,
    started_at: s.started_at,
    finished_at: s.finished_at,
    energy_level: s.energy_level ?? null,
    available_minutes: s.available_minutes ?? null,
    notes: s.notes,
    items: s.items
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((item) => {
        const ex = getExerciseById(item.exercise_id);
        const tpl = tplByExId.get(item.exercise_id);
        const tracking: TrackingType = ex?.tracking_type ?? 'weight_reps';
        const category = ex?.category ?? 'strength';
        const baseRest = tpl?.rest_seconds ?? ex?.default_rest_seconds ?? 90;
        const energyRestDelta =
          tracking === 'duration' || category === 'cardio'
            ? 0
            : s.energy_level === 1
              ? 30
              : s.energy_level === 2
                ? 15
                : 0;
        return {
          ...item,
          exercise_name: ex?.name ?? item.exercise_id,
          exercise_name_es: ex?.name_es ?? item.exercise_id,
          exercise_equipment: ex?.equipment ?? null,
          category,
          tracking_type: tracking,
          load_input_mode: ex?.load_input_mode ?? 'total',
          movement_pattern: ex?.movement_pattern ?? 'isolation_upper',
          default_rest_seconds: baseRest + energyRestDelta,
          target_reps_min: tpl?.target_reps_min ?? 8,
          target_reps_max: tpl?.target_reps_max ?? 12,
          progression_rule:
            (tpl?.progression_rule as ProgressionRule) ??
            (tracking === 'duration' ? 'none' : 'double'),
          weight_increment_kg:
            tpl?.weight_increment_kg ?? ex?.default_weight_increment_kg ?? 2.5,
          sets: item.sets.map((st) => ({ ...st })),
        };
      }),
  };
}

export function substituteExerciseInSession(
  workoutExerciseId: string,
  newExerciseId: string,
  updateRoutineToo = false
): void {
  const state = getWebState();
  for (const s of state.sessions) {
    const we = s.items.find((i) => i.id === workoutExerciseId);
    if (!we) continue;

    const oldExId = we.exercise_id;
    const prevSets = getLastCompletedSetsByExercise(newExerciseId, s.id);
    we.substituted_from_id = we.substituted_from_id ?? oldExId;
    we.exercise_id = newExerciseId;

    we.sets.forEach((st, idx) => {
      if (st.is_completed) return;
      const p = prevSets[idx] ?? prevSets[prevSets.length - 1];
      st.exercise_id = newExerciseId;
      st.weight_kg = p?.weight_kg ?? null;
      st.reps = p?.reps ?? st.reps;
      st.rir = p?.rir ?? st.rir;
      st.duration_seconds = p?.duration_seconds ?? st.duration_seconds;
    });

    if (updateRoutineToo && s.routine_id) {
      const routine = state.routines.find((r) => r.id === s.routine_id);
      if (routine) {
        for (const rItem of routine.items) {
          if (rItem.exercise_id === oldExId) {
            rItem.exercise_id = newExerciseId;
          }
        }
      }
    }
    break;
  }
  persistWebStore();
}

export function addExerciseToSession(sessionId: string, exerciseId: string): string {
  const s = getWebState().sessions.find((x) => x.id === sessionId);
  if (!s) return '';
  const weId = generateId();
  const prev = getLastCompletedSetsByExercise(exerciseId, sessionId)[0];

  s.items.push({
    id: weId,
    session_id: sessionId,
    exercise_id: exerciseId,
    substituted_from_id: null,
    sort_order: s.items.length,
    superset_group: null,
    notes: null,
    sets: [
      {
        id: generateId(),
        workout_exercise_id: weId,
        exercise_id: exerciseId,
        set_number: 1,
        set_type: 'working',
        weight_kg: prev?.weight_kg ?? null,
        reps: prev?.reps ?? 10,
        rir: prev?.rir ?? 2,
        duration_seconds: prev?.duration_seconds ?? 45,
        is_completed: false,
        completed_at: null,
      },
    ],
  });
  persistWebStore();
  return weId;
}

export function removeExerciseFromSession(workoutExerciseId: string): void {
  for (const s of getWebState().sessions) {
    s.items = s.items.filter((i) => i.id !== workoutExerciseId);
  }
  persistWebStore();
}

export function addSet(workoutExerciseId: string, exerciseId: string): void {
  for (const s of getWebState().sessions) {
    const item = s.items.find((i) => i.id === workoutExerciseId);
    if (item) {
      const last = item.sets[item.sets.length - 1];
      item.sets.push({
        id: generateId(),
        workout_exercise_id: workoutExerciseId,
        exercise_id: exerciseId,
        set_number: item.sets.length + 1,
        set_type: 'working',
        weight_kg: last?.weight_kg ?? null,
        reps: last?.reps ?? 10,
        rir: last?.rir ?? 2,
        duration_seconds: last?.duration_seconds ?? 45,
        is_completed: false,
        completed_at: null,
      });
      break;
    }
  }
  persistWebStore();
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
  for (const s of getWebState().sessions) {
    for (const item of s.items) {
      const target = item.sets.find((st) => st.id === setId);
      if (target) {
        Object.assign(target, patch);
        persistWebStore();
        return;
      }
    }
  }
}

export function deleteSet(setId: string): void {
  for (const s of getWebState().sessions) {
    for (const item of s.items) {
      const before = item.sets.length;
      item.sets = item.sets.filter((st) => st.id !== setId);
      if (item.sets.length !== before) {
        item.sets.forEach((st, idx) => {
          st.set_number = idx + 1;
        });
      }
    }
  }
  persistWebStore();
}

export function finishSession(sessionId: string, notes?: string): void {
  const s = getWebState().sessions.find((x) => x.id === sessionId);
  if (!s) return;
  s.finished_at = Date.now();
  s.notes = notes ?? null;
  persistWebStore();
}

export function discardSession(sessionId: string): void {
  const state = getWebState();
  state.sessions = state.sessions.filter((s) => s.id !== sessionId);
  persistWebStore();
}

export function listCompletedSessions(limit = 30): CompletedSessionSummary[] {
  return getWebState()
    .sessions.filter((s) => s.finished_at !== null)
    .sort((a, b) => (b.finished_at ?? 0) - (a.finished_at ?? 0))
    .slice(0, limit)
    .map((s) => ({
      id: s.id,
      name: s.name,
      started_at: s.started_at,
      finished_at: s.finished_at as number,
      completed_sets: s.items.reduce(
        (acc, it) => acc + it.sets.filter((st) => st.is_completed).length,
        0
      ),
    }));
}

export function getExerciseHistory(
  exerciseId: string,
  limit = 20
): ExerciseHistoryEntry[] {
  const entries: ExerciseHistoryEntry[] = [];
  for (const s of getWebState().sessions) {
    if (s.finished_at === null) continue;
    for (const item of s.items) {
      if (item.exercise_id !== exerciseId) continue;
      for (const st of item.sets) {
        if (st.is_completed && st.completed_at !== null) {
          entries.push({
            session_id: s.id,
            session_name: s.name,
            completed_at: st.completed_at,
            weight_kg: st.weight_kg,
            reps: st.reps,
            duration_seconds: st.duration_seconds,
            set_type: st.set_type,
          });
        }
      }
    }
  }
  return entries
    .sort((a, b) => b.completed_at - a.completed_at)
    .slice(0, limit);
}

export function listSessionsInRange(
  startMs: number,
  endMs: number
): CalendarSessionItem[] {
  return getWebState()
    .sessions.filter(
      (s) =>
        s.finished_at !== null &&
        s.finished_at >= startMs &&
        s.finished_at <= endMs
    )
    .sort((a, b) => (b.finished_at ?? 0) - (a.finished_at ?? 0))
    .map((s) => {
      let completedSets = 0;
      let cardioSeconds = 0;
      let hasStrength = false;
      for (const item of s.items) {
        const ex = getExerciseById(item.exercise_id);
        for (const st of item.sets) {
          if (!st.is_completed) continue;
          completedSets++;
          if (ex?.category === 'cardio') {
            cardioSeconds += st.duration_seconds ?? 0;
          } else {
            hasStrength = true;
          }
        }
      }
      return {
        id: s.id,
        name: s.name,
        started_at: s.started_at,
        finished_at: s.finished_at as number,
        completed_sets: completedSets,
        cardio_minutes: Math.round(cardioSeconds / 60),
        has_strength: hasStrength,
      };
    });
}

export function listCompletedSetsForAnalytics(
  sinceMs: number
): AnalyticsSetRecord[] {
  const out: AnalyticsSetRecord[] = [];
  for (const s of getWebState().sessions) {
    if (s.finished_at === null) continue;
    for (const item of s.items) {
      const ex = getExerciseById(item.exercise_id);
      if (!ex) continue;
      for (const st of item.sets) {
        if (!st.is_completed || st.completed_at === null || st.completed_at < sinceMs) {
          continue;
        }
        out.push({
          completed_at: st.completed_at,
          set_type: st.set_type,
          rir: st.rir,
          exercise_id: st.exercise_id,
          exercise_name_es: ex.name_es,
          category: ex.category,
          tracking_type: ex.tracking_type,
          fatigue_multiplier: ex.fatigue_multiplier,
          muscles: ex.muscles.map((m) => ({
            muscle_id: m.muscle_id,
            role: m.role,
            activation_factor: m.activation_factor,
          })),
        });
      }
    }
  }
  return out;
}

export function listRecentSessionEnergyLevels(limit = 5): (number | null)[] {
  return getWebState()
    .sessions.filter((s) => s.finished_at !== null)
    .sort((a, b) => (b.finished_at ?? 0) - (a.finished_at ?? 0))
    .slice(0, limit)
    .map((s) => s.energy_level ?? null);
}

export function countStagnatedLinearExercises(): number {
  const seen = new Set<string>();
  let stagnated = 0;

  for (const r of getWebState().routines) {
    for (const item of r.items) {
      if (item.progression_rule !== 'linear' || seen.has(item.exercise_id)) {
        continue;
      }
      seen.add(item.exercise_id);
      const recent = getRecentWorkingSessionsByExercise(item.exercise_id, 2);
      if (recent.length < 2) continue;
      const missed0 = recent[0].some((s) => (s.reps ?? 0) < item.target_reps_min);
      const missed1 = recent[1].some((s) => (s.reps ?? 0) < item.target_reps_min);
      if (missed0 && missed1) stagnated++;
    }
  }

  return stagnated;
}

export function updateWorkoutExerciseSupersetGroups(
  updates: { id: string; superset_group: string | null }[]
): void {
  if (updates.length === 0) return;
  const map = new Map(updates.map((u) => [u.id, u.superset_group]));
  for (const s of getWebState().sessions) {
    for (const item of s.items) {
      if (map.has(item.id)) {
        item.superset_group = map.get(item.id) ?? null;
      }
    }
  }
  persistWebStore();
}

export function listCompletedSetsForCsvExport(
  bodyweightKg: number | null = null
): CsvWorkoutSetRow[] {
  const out: CsvWorkoutSetRow[] = [];
  for (const s of getWebState().sessions) {
    if (s.finished_at === null) continue;
    for (const item of s.items) {
      const ex = getExerciseById(item.exercise_id);
      if (!ex) continue;
      for (const st of item.sets) {
        if (!st.is_completed || st.completed_at === null) continue;
        out.push({
          completed_at: st.completed_at,
          session_name: s.name,
          exercise_name: ex.name,
          exercise_name_es: ex.name_es,
          set_number: st.set_number,
          set_type: st.set_type,
          tracking_type: ex.tracking_type,
          weight_kg: st.weight_kg,
          reps: st.reps,
          rir: st.rir,
          duration_seconds: st.duration_seconds,
          bodyweight_kg: bodyweightKg,
        });
      }
    }
  }
  return out;
}
