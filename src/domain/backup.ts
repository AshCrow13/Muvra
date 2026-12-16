import exercisesSeed from '@/data/exercises.seed.json';
import musclesSeed from '@/data/muscles.seed.json';
import type { AppLanguage } from '@/domain/types';

export const BACKUP_SCHEMA_VERSION = 1;
export const BACKUP_APP_VERSION = '1.0.1';

const SEED_EXERCISE_IDS = new Set(
  (exercisesSeed as { id: string }[]).map((e) => e.id)
);
const SEED_MUSCLE_IDS = new Set(
  (musclesSeed as { id: string }[]).map((m) => m.id)
);

export interface BackupUserSettingsRow {
  id: number;
  weight_unit: string;
  language?: string;
  default_rest_seconds: number;
  recovery_factor: number;
  current_bodyweight_kg: number | null;
  body_map_gender: string;
  available_equipment: string;
  rest_sound_enabled: number;
  rest_vibration_enabled: number;
}

export interface BackupCustomExerciseRow {
  id: string;
  name: string;
  name_es: string;
  force: string | null;
  level: string;
  mechanic: string | null;
  equipment: string | null;
  category: string;
  tracking_type: string;
  movement_pattern: string;
  load_input_mode: string;
  instructions: string;
  common_mistakes: string;
  images: string;
  default_rest_seconds: number;
  default_weight_increment_kg: number;
  fatigue_multiplier: number;
  is_archived: number;
}

export interface BackupCustomExerciseMuscleRow {
  exercise_id: string;
  muscle_id: string;
  role: string;
  activation_factor: number;
}

export interface BackupRoutineRow {
  id: string;
  name: string;
  description: string | null;
  estimated_minutes: number;
  scheduled_days: string;
  sort_order: number;
  created_at: number;
  updated_at: number;
}

export interface BackupRoutineExerciseRow {
  id: string;
  routine_id: string;
  exercise_id: string;
  sort_order: number;
  superset_group: string | null;
  target_sets: number;
  target_reps_min: number;
  target_reps_max: number;
  rest_seconds: number;
  progression_rule: string;
  weight_increment_kg: number;
  notes: string | null;
}

export interface BackupWorkoutSessionRow {
  id: string;
  routine_id: string | null;
  name: string;
  started_at: number;
  finished_at: number | null;
  energy_level: number | null;
  available_minutes: number | null;
  bodyweight_kg: number | null;
  notes: string | null;
}

export interface BackupWorkoutExerciseRow {
  id: string;
  session_id: string;
  exercise_id: string;
  substituted_from_id: string | null;
  sort_order: number;
  superset_group: string | null;
  notes: string | null;
}

export interface BackupWorkoutSetRow {
  id: string;
  workout_exercise_id: string;
  exercise_id: string;
  set_number: number;
  set_type: string;
  weight_kg: number | null;
  reps: number | null;
  rir: number | null;
  duration_seconds: number | null;
  is_completed: number;
  completed_at: number | null;
}

export interface BackupData {
  user_settings: BackupUserSettingsRow[];
  custom_exercises: BackupCustomExerciseRow[];
  custom_exercise_muscles: BackupCustomExerciseMuscleRow[];
  routines: BackupRoutineRow[];
  routine_exercises: BackupRoutineExerciseRow[];
  workout_sessions: BackupWorkoutSessionRow[];
  workout_exercises: BackupWorkoutExerciseRow[];
  workout_sets: BackupWorkoutSetRow[];
}

export interface BackupPayload {
  schema_version: number;
  exported_at: string;
  app_version: string;
  data: BackupData;
}

export interface BackupSummary {
  exportedAt: string;
  routinesCount: number;
  sessionsCount: number;
  setsCount: number;
  customExercisesCount: number;
}

export type BackupValidationResult =
  | { ok: true; payload: BackupPayload; summary: BackupSummary }
  | { ok: false; error: string };

const REQUIRED_ARRAYS: (keyof BackupData)[] = [
  'user_settings',
  'custom_exercises',
  'custom_exercise_muscles',
  'routines',
  'routine_exercises',
  'workout_sessions',
  'workout_exercises',
  'workout_sets',
];

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * Serializa el estado local del usuario en un respaldo JSON versionado.
 */
export function serializeBackup(data: BackupData, now = new Date()): string {
  const payload: BackupPayload = {
    schema_version: BACKUP_SCHEMA_VERSION,
    exported_at: now.toISOString(),
    app_version: BACKUP_APP_VERSION,
    data,
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Parsea y valida un respaldo JSON verificando schema_version, estructura e integridad referencial.
 */
export function parseAndValidateBackup(
  rawJson: string,
  lang: AppLanguage = 'es'
): BackupValidationResult {
  const isEn = lang === 'en';
  const trimmed = rawJson.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: isEn ? 'The JSON backup is empty.' : 'El respaldo JSON está vacío.',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      ok: false,
      error: isEn
        ? 'The text is not valid JSON.'
        : 'El texto no tiene un formato JSON válido.',
    };
  }

  if (!isRecord(parsed)) {
    return {
      ok: false,
      error: isEn
        ? 'Backup root must be a JSON object.'
        : 'La raíz del respaldo debe ser un objeto JSON.',
    };
  }

  if (parsed.schema_version !== BACKUP_SCHEMA_VERSION) {
    return {
      ok: false,
      error: isEn
        ? `Unsupported schema version (${String(parsed.schema_version)}). Expected v${BACKUP_SCHEMA_VERSION}.`
        : `Versión de esquema no soportada (${String(parsed.schema_version)}). Se esperaba v${BACKUP_SCHEMA_VERSION}.`,
    };
  }

  if (!isRecord(parsed.data)) {
    return {
      ok: false,
      error: isEn
        ? 'Missing "data" block in backup.'
        : 'Falta el bloque "data" en el respaldo.',
    };
  }

  for (const key of REQUIRED_ARRAYS) {
    if (!Array.isArray(parsed.data[key])) {
      return {
        ok: false,
        error: isEn
          ? `Missing or invalid required array "data.${key}".`
          : `Falta o es inválido el arreglo obligatorio "data.${key}".`,
      };
    }
  }

  const data = parsed.data as unknown as BackupData;

  const customExIds = new Set<string>();
  for (const ex of data.custom_exercises) {
    if (!isRecord(ex) || typeof ex.id !== 'string' || !ex.id || typeof ex.name_es !== 'string') {
      return {
        ok: false,
        error: isEn
          ? 'Invalid record in "custom_exercises".'
          : 'Registro inválido en "custom_exercises".',
      };
    }
    customExIds.add(ex.id);
  }

  const validExerciseIds = new Set<string>([...SEED_EXERCISE_IDS, ...customExIds]);

  for (const em of data.custom_exercise_muscles) {
    if (
      !isRecord(em) ||
      typeof em.exercise_id !== 'string' ||
      !customExIds.has(em.exercise_id)
    ) {
      return {
        ok: false,
        error: isEn
          ? 'Broken integrity: "custom_exercise_muscles" references a non-existent exercise.'
          : 'Integridad rota: "custom_exercise_muscles" referencia un ejercicio inexistente.',
      };
    }
    if (typeof em.muscle_id !== 'string' || !SEED_MUSCLE_IDS.has(em.muscle_id)) {
      return {
        ok: false,
        error: isEn
          ? `Broken integrity: "custom_exercise_muscles" references an unknown muscle (${String(em.muscle_id)}).`
          : `Integridad rota: "custom_exercise_muscles" referencia un músculo desconocido (${String(em.muscle_id)}).`,
      };
    }
  }

  const routineIds = new Set<string>();
  for (const r of data.routines) {
    if (!isRecord(r) || typeof r.id !== 'string' || !r.id || typeof r.name !== 'string') {
      return {
        ok: false,
        error: isEn
          ? 'Invalid record in "routines".'
          : 'Registro inválido en "routines".',
      };
    }
    routineIds.add(r.id);
  }

  for (const re of data.routine_exercises) {
    if (
      !isRecord(re) ||
      typeof re.id !== 'string' ||
      typeof re.routine_id !== 'string' ||
      !routineIds.has(re.routine_id)
    ) {
      return {
        ok: false,
        error: isEn
          ? 'Broken integrity: "routine_exercises" references a non-existent routine.'
          : 'Integridad rota: "routine_exercises" referencia una rutina inexistente.',
      };
    }
    if (typeof re.exercise_id !== 'string' || !validExerciseIds.has(re.exercise_id)) {
      return {
        ok: false,
        error: isEn
          ? `Broken integrity: "routine_exercises" references an unknown exercise (${String(re.exercise_id)}).`
          : `Integridad rota: "routine_exercises" referencia un ejercicio desconocido (${String(re.exercise_id)}).`,
      };
    }
  }

  const sessionIds = new Set<string>();
  for (const s of data.workout_sessions) {
    if (!isRecord(s) || typeof s.id !== 'string' || !s.id || typeof s.name !== 'string') {
      return {
        ok: false,
        error: isEn
          ? 'Invalid record in "workout_sessions".'
          : 'Registro inválido en "workout_sessions".',
      };
    }
    if (
      s.routine_id !== null &&
      s.routine_id !== undefined &&
      (typeof s.routine_id !== 'string' || !routineIds.has(s.routine_id))
    ) {
      return {
        ok: false,
        error: isEn
          ? `Broken integrity: "workout_sessions" references a non-existent routine (${String(s.routine_id)}).`
          : `Integridad rota: "workout_sessions" referencia una rutina inexistente (${String(s.routine_id)}).`,
      };
    }
    sessionIds.add(s.id);
  }

  const workoutExIds = new Set<string>();
  for (const we of data.workout_exercises) {
    if (
      !isRecord(we) ||
      typeof we.id !== 'string' ||
      typeof we.session_id !== 'string' ||
      !sessionIds.has(we.session_id)
    ) {
      return {
        ok: false,
        error: isEn
          ? 'Broken integrity: "workout_exercises" references a non-existent session.'
          : 'Integridad rota: "workout_exercises" referencia una sesión inexistente.',
      };
    }
    if (typeof we.exercise_id !== 'string' || !validExerciseIds.has(we.exercise_id)) {
      return {
        ok: false,
        error: isEn
          ? `Broken integrity: "workout_exercises" references an unknown exercise (${String(we.exercise_id)}).`
          : `Integridad rota: "workout_exercises" referencia un ejercicio desconocido (${String(we.exercise_id)}).`,
      };
    }
    if (
      we.substituted_from_id !== null &&
      we.substituted_from_id !== undefined &&
      (typeof we.substituted_from_id !== 'string' || !validExerciseIds.has(we.substituted_from_id))
    ) {
      return {
        ok: false,
        error: isEn
          ? `Broken integrity: "workout_exercises" references an unknown substituted exercise (${String(we.substituted_from_id)}).`
          : `Integridad rota: "workout_exercises" referencia un ejercicio sustituido desconocido (${String(we.substituted_from_id)}).`,
      };
    }
    workoutExIds.add(we.id);
  }

  for (const st of data.workout_sets) {
    if (
      !isRecord(st) ||
      typeof st.id !== 'string' ||
      typeof st.workout_exercise_id !== 'string' ||
      !workoutExIds.has(st.workout_exercise_id)
    ) {
      return {
        ok: false,
        error: isEn
          ? 'Broken integrity: "workout_sets" references a non-existent workout exercise.'
          : 'Integridad rota: "workout_sets" referencia un ejercicio de sesión inexistente.',
      };
    }
    if (typeof st.exercise_id !== 'string' || !validExerciseIds.has(st.exercise_id)) {
      return {
        ok: false,
        error: isEn
          ? `Broken integrity: "workout_sets" references an unknown exercise (${String(st.exercise_id)}).`
          : `Integridad rota: "workout_sets" referencia un ejercicio desconocido (${String(st.exercise_id)}).`,
      };
    }
  }

  const exportedAt =
    typeof parsed.exported_at === 'string' && parsed.exported_at
      ? parsed.exported_at
      : new Date().toISOString();

  return {
    ok: true,
    payload: {
      schema_version: BACKUP_SCHEMA_VERSION,
      exported_at: exportedAt,
      app_version:
        typeof parsed.app_version === 'string'
          ? parsed.app_version
          : BACKUP_APP_VERSION,
      data,
    },
    summary: {
      exportedAt,
      routinesCount: data.routines.length,
      sessionsCount: data.workout_sessions.length,
      setsCount: data.workout_sets.length,
      customExercisesCount: data.custom_exercises.length,
    },
  };
}
