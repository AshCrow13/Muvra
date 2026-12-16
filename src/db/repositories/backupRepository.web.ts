import {
  serializeBackup,
  type BackupCustomExerciseMuscleRow,
  type BackupCustomExerciseRow,
  type BackupPayload,
  type BackupRoutineExerciseRow,
  type BackupRoutineRow,
  type BackupWorkoutExerciseRow,
  type BackupWorkoutSessionRow,
  type BackupWorkoutSetRow,
} from '@/domain/backup';
import type {
  ExerciseForce,
  ExerciseLevel,
  ExerciseMechanic,
  LoadInputMode,
  MovementPattern,
  MuscleRole,
  ProgressionRule,
  SetType,
  TrackingType,
} from '@/domain/types';
import {
  getWebState,
  persistWebStore,
  type WebExerciseRow,
  type WebRoutineRow,
  type WebSessionRow,
  type WebSetRow,
} from '../webStore';

function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function exportDatabaseBackup(): string {
  const state = getWebState();
  const s = state.settings;

  const customExercises: BackupCustomExerciseRow[] = state.customExercises.map((e) => ({
    id: e.id,
    name: e.name,
    name_es: e.name_es,
    force: e.force,
    level: e.level,
    mechanic: e.mechanic,
    equipment: e.equipment,
    category: e.category,
    tracking_type: e.tracking_type,
    movement_pattern: e.movement_pattern,
    load_input_mode: e.load_input_mode,
    instructions: JSON.stringify(e.instructions),
    common_mistakes: JSON.stringify(e.common_mistakes),
    images: JSON.stringify(e.images),
    default_rest_seconds: e.default_rest_seconds,
    default_weight_increment_kg: e.default_weight_increment_kg,
    fatigue_multiplier: e.fatigue_multiplier,
    is_archived: e.is_archived ? 1 : 0,
  }));

  const customMuscles: BackupCustomExerciseMuscleRow[] = state.customExercises.flatMap(
    (e) =>
      e.muscles.map((m) => ({
        exercise_id: e.id,
        muscle_id: m.muscle_id,
        role: m.role,
        activation_factor: m.activation_factor,
      }))
  );

  const routines: BackupRoutineRow[] = state.routines.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    estimated_minutes: r.estimated_minutes,
    scheduled_days: JSON.stringify(r.scheduled_days ?? []),
    sort_order: r.sort_order,
    created_at: r.created_at,
    updated_at: r.updated_at,
  }));

  const routineExercises: BackupRoutineExerciseRow[] = state.routines.flatMap((r) =>
    r.items.map((it) => ({
      id: it.id,
      routine_id: r.id,
      exercise_id: it.exercise_id,
      sort_order: it.sort_order,
      superset_group: it.superset_group,
      target_sets: it.target_sets,
      target_reps_min: it.target_reps_min,
      target_reps_max: it.target_reps_max,
      rest_seconds: it.rest_seconds,
      progression_rule: it.progression_rule,
      weight_increment_kg: it.weight_increment_kg,
      notes: it.notes,
    }))
  );

  const workoutSessions: BackupWorkoutSessionRow[] = state.sessions.map((ws) => ({
    id: ws.id,
    routine_id: ws.routine_id,
    name: ws.name,
    started_at: ws.started_at,
    finished_at: ws.finished_at,
    energy_level: ws.energy_level ?? null,
    available_minutes: ws.available_minutes ?? null,
    bodyweight_kg: null,
    notes: ws.notes,
  }));

  const workoutExercises: BackupWorkoutExerciseRow[] = state.sessions.flatMap((ws) =>
    ws.items.map((we) => ({
      id: we.id,
      session_id: ws.id,
      exercise_id: we.exercise_id,
      substituted_from_id: we.substituted_from_id,
      sort_order: we.sort_order,
      superset_group: we.superset_group,
      notes: we.notes,
    }))
  );

  const workoutSets: BackupWorkoutSetRow[] = state.sessions.flatMap((ws) =>
    ws.items.flatMap((we) =>
      we.sets.map((st) => ({
        id: st.id,
        workout_exercise_id: we.id,
        exercise_id: st.exercise_id,
        set_number: st.set_number,
        set_type: st.set_type,
        weight_kg: st.weight_kg,
        reps: st.reps,
        rir: st.rir,
        duration_seconds: st.duration_seconds,
        is_completed: st.is_completed ? 1 : 0,
        completed_at: st.completed_at,
      }))
    )
  );

  return serializeBackup({
    user_settings: [
      {
        id: 1,
        weight_unit: s.weight_unit,
        language: s.language,
        default_rest_seconds: s.default_rest_seconds,
        recovery_factor: s.recovery_factor,
        current_bodyweight_kg: s.current_bodyweight_kg,
        body_map_gender: s.body_map_gender,
        available_equipment: JSON.stringify(s.available_equipment ?? []),
        rest_sound_enabled: s.rest_sound_enabled ? 1 : 0,
        rest_vibration_enabled: s.rest_vibration_enabled ? 1 : 0,
      },
    ],
    custom_exercises: customExercises,
    custom_exercise_muscles: customMuscles,
    routines,
    routine_exercises: routineExercises,
    workout_sessions: workoutSessions,
    workout_exercises: workoutExercises,
    workout_sets: workoutSets,
  });
}

export function importDatabaseBackup(payload: BackupPayload): void {
  const state = getWebState();
  const snapshot = JSON.stringify(state);

  try {
    const { data } = payload;

    const s = data.user_settings[0];
    if (s) {
      state.settings = {
        ...state.settings,
        weight_unit: s.weight_unit === 'lb' ? 'lb' : 'kg',
        language: s.language === 'en' ? 'en' : 'es',
        default_rest_seconds: s.default_rest_seconds,
        recovery_factor: s.recovery_factor,
        current_bodyweight_kg: s.current_bodyweight_kg ?? null,
        body_map_gender: s.body_map_gender === 'female' ? 'female' : 'male',
        available_equipment: safeJsonParse<string[]>(s.available_equipment, []),
        rest_sound_enabled: Boolean(s.rest_sound_enabled),
        rest_vibration_enabled: Boolean(s.rest_vibration_enabled),
      };
    }

    const musclesByExId = new Map<
      string,
      { muscle_id: string; role: MuscleRole; activation_factor: number }[]
    >();
    for (const em of data.custom_exercise_muscles) {
      const arr = musclesByExId.get(em.exercise_id) ?? [];
      arr.push({
        muscle_id: em.muscle_id,
        role: em.role as MuscleRole,
        activation_factor: em.activation_factor,
      });
      musclesByExId.set(em.exercise_id, arr);
    }

    state.customExercises = data.custom_exercises.map(
      (ex): WebExerciseRow => ({
        id: ex.id,
        name: ex.name,
        name_es: ex.name_es,
        force: ex.force as ExerciseForce | null,
        level: ex.level as ExerciseLevel,
        mechanic: ex.mechanic as ExerciseMechanic | null,
        equipment: ex.equipment,
        category: ex.category,
        tracking_type: ex.tracking_type as TrackingType,
        movement_pattern: ex.movement_pattern as MovementPattern,
        load_input_mode: ex.load_input_mode as LoadInputMode,
        instructions: safeJsonParse<string[]>(ex.instructions, []),
        common_mistakes: safeJsonParse<string[]>(ex.common_mistakes, []),
        images: safeJsonParse<string[]>(ex.images, []),
        default_rest_seconds: ex.default_rest_seconds,
        default_weight_increment_kg: ex.default_weight_increment_kg,
        fatigue_multiplier: ex.fatigue_multiplier,
        is_custom: true,
        is_archived: Boolean(ex.is_archived),
        muscles: musclesByExId.get(ex.id) ?? [],
      })
    );

    const itemsByRoutineId = new Map<string, WebRoutineRow['items']>();
    for (const re of data.routine_exercises) {
      const arr = itemsByRoutineId.get(re.routine_id) ?? [];
      arr.push({
        id: re.id,
        exercise_id: re.exercise_id,
        sort_order: re.sort_order,
        superset_group: re.superset_group,
        target_sets: re.target_sets,
        target_reps_min: re.target_reps_min,
        target_reps_max: re.target_reps_max,
        rest_seconds: re.rest_seconds,
        progression_rule: re.progression_rule as ProgressionRule,
        weight_increment_kg: re.weight_increment_kg,
        notes: re.notes,
      });
      itemsByRoutineId.set(re.routine_id, arr);
    }

    state.routines = data.routines.map(
      (r): WebRoutineRow => ({
        id: r.id,
        name: r.name,
        description: r.description,
        estimated_minutes: r.estimated_minutes,
        scheduled_days: safeJsonParse<number[]>(r.scheduled_days, []),
        sort_order: r.sort_order,
        created_at: r.created_at,
        updated_at: r.updated_at,
        items: (itemsByRoutineId.get(r.id) ?? []).sort(
          (a, b) => a.sort_order - b.sort_order
        ),
      })
    );

    const setsByWeId = new Map<string, WebSetRow[]>();
    for (const st of data.workout_sets) {
      const arr = setsByWeId.get(st.workout_exercise_id) ?? [];
      arr.push({
        id: st.id,
        workout_exercise_id: st.workout_exercise_id,
        exercise_id: st.exercise_id,
        set_number: st.set_number,
        set_type: st.set_type as SetType,
        weight_kg: st.weight_kg,
        reps: st.reps,
        rir: st.rir,
        duration_seconds: st.duration_seconds,
        is_completed: Boolean(st.is_completed),
        completed_at: st.completed_at,
      });
      setsByWeId.set(st.workout_exercise_id, arr);
    }

    const weBySessionId = new Map<string, WebSessionRow['items']>();
    for (const we of data.workout_exercises) {
      const arr = weBySessionId.get(we.session_id) ?? [];
      arr.push({
        id: we.id,
        session_id: we.session_id,
        exercise_id: we.exercise_id,
        substituted_from_id: we.substituted_from_id,
        sort_order: we.sort_order,
        superset_group: we.superset_group,
        notes: we.notes,
        sets: (setsByWeId.get(we.id) ?? []).sort(
          (a, b) => a.set_number - b.set_number
        ),
      });
      weBySessionId.set(we.session_id, arr);
    }

    state.sessions = data.workout_sessions.map(
      (ws): WebSessionRow => ({
        id: ws.id,
        routine_id: ws.routine_id,
        name: ws.name,
        started_at: ws.started_at,
        finished_at: ws.finished_at,
        energy_level: ws.energy_level,
        available_minutes: ws.available_minutes,
        notes: ws.notes,
        items: (weBySessionId.get(ws.id) ?? []).sort(
          (a, b) => a.sort_order - b.sort_order
        ),
      })
    );

    persistWebStore();
  } catch (err) {
    const prev = JSON.parse(snapshot) as typeof state;
    state.settings = prev.settings;
    state.customExercises = prev.customExercises;
    state.routines = prev.routines;
    state.sessions = prev.sessions;
    throw err;
  }
}
