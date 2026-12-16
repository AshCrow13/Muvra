import {
  BACKUP_APP_VERSION,
  BACKUP_SCHEMA_VERSION,
  parseAndValidateBackup,
  serializeBackup,
  type BackupData,
  type BackupPayload,
  type BackupRoutineExerciseRow,
  type BackupRoutineRow,
  type BackupUserSettingsRow,
  type BackupWorkoutExerciseRow,
  type BackupWorkoutSessionRow,
  type BackupWorkoutSetRow,
} from '@/domain/backup';
import type { AppLanguage } from '@/domain/types';

export interface BuildDemoBackupOptions {
  language: AppLanguage;
  nowMs?: number;
  currentSettings?: Partial<BackupUserSettingsRow>;
}

interface DemoExerciseSpec {
  exerciseId: string;
  targetSets: number;
  targetRepsMin: number;
  targetRepsMax: number;
  restSeconds: number;
  weightIncrementKg: number;
  progressionRule: 'double' | 'linear';
  baseWeightKg: number | null;
  progressionStepKg: number;
  baseReps: number | null;
  baseDurationSeconds?: number | null;
}

interface DemoRoutineTemplate {
  key: 'push' | 'pull' | 'legs';
  id: string;
  nameEs: string;
  nameEn: string;
  descEs: string;
  descEn: string;
  estimatedMinutes: number;
  scheduledDays: number[];
  exercises: DemoExerciseSpec[];
}

const HOUR_MS = 60 * 60 * 1000;
const MIN_MS = 60 * 1000;

const DEMO_ROUTINES: DemoRoutineTemplate[] = [
  {
    key: 'push',
    id: 'demo-routine-push',
    nameEs: 'Push • Pecho, Hombro y Tríceps',
    nameEn: 'Push • Chest, Shoulders & Triceps',
    descEs: 'Empuje horizontal y vertical con sobrecarga progresiva.',
    descEn: 'Horizontal and vertical pressing with progressive overload.',
    estimatedMinutes: 55,
    scheduledDays: [1, 4],
    exercises: [
      {
        exerciseId: 'barbell_bench_press',
        targetSets: 3,
        targetRepsMin: 6,
        targetRepsMax: 8,
        restSeconds: 150,
        weightIncrementKg: 2.5,
        progressionRule: 'linear',
        baseWeightKg: 75,
        progressionStepKg: 2.5,
        baseReps: 7,
      },
      {
        exerciseId: 'incline_dumbbell_press',
        targetSets: 3,
        targetRepsMin: 8,
        targetRepsMax: 12,
        restSeconds: 120,
        weightIncrementKg: 2,
        progressionRule: 'double',
        baseWeightKg: 24,
        progressionStepKg: 2,
        baseReps: 10,
      },
      {
        exerciseId: 'dumbbell_lateral_raise',
        targetSets: 3,
        targetRepsMin: 12,
        targetRepsMax: 15,
        restSeconds: 60,
        weightIncrementKg: 1,
        progressionRule: 'double',
        baseWeightKg: 10,
        progressionStepKg: 1,
        baseReps: 13,
      },
      {
        exerciseId: 'triceps_rope_pushdown',
        targetSets: 3,
        targetRepsMin: 10,
        targetRepsMax: 14,
        restSeconds: 60,
        weightIncrementKg: 1.25,
        progressionRule: 'double',
        baseWeightKg: 22.5,
        progressionStepKg: 1.25,
        baseReps: 12,
      },
    ],
  },
  {
    key: 'pull',
    id: 'demo-routine-pull',
    nameEs: 'Pull • Espalda y Bíceps',
    nameEn: 'Pull • Back & Biceps',
    descEs: 'Tracción vertical y horizontal para densidad y amplitud.',
    descEn: 'Vertical and horizontal pulling for back width and thickness.',
    estimatedMinutes: 55,
    scheduledDays: [2, 5],
    exercises: [
      {
        exerciseId: 'pull_up',
        targetSets: 3,
        targetRepsMin: 6,
        targetRepsMax: 10,
        restSeconds: 150,
        weightIncrementKg: 2.5,
        progressionRule: 'double',
        baseWeightKg: null,
        progressionStepKg: 0,
        baseReps: 8,
      },
      {
        exerciseId: 'barbell_bent_over_row',
        targetSets: 3,
        targetRepsMin: 8,
        targetRepsMax: 10,
        restSeconds: 120,
        weightIncrementKg: 2.5,
        progressionRule: 'linear',
        baseWeightKg: 65,
        progressionStepKg: 2.5,
        baseReps: 9,
      },
      {
        exerciseId: 'lat_pulldown',
        targetSets: 3,
        targetRepsMin: 10,
        targetRepsMax: 12,
        restSeconds: 120,
        weightIncrementKg: 2.5,
        progressionRule: 'double',
        baseWeightKg: 55,
        progressionStepKg: 2.5,
        baseReps: 10,
      },
      {
        exerciseId: 'barbell_bicep_curl',
        targetSets: 3,
        targetRepsMin: 10,
        targetRepsMax: 12,
        restSeconds: 90,
        weightIncrementKg: 1.25,
        progressionRule: 'double',
        baseWeightKg: 30,
        progressionStepKg: 1.25,
        baseReps: 11,
      },
    ],
  },
  {
    key: 'legs',
    id: 'demo-routine-legs',
    nameEs: 'Legs • Pierna y Core',
    nameEn: 'Legs • Lower Body & Core',
    descEs: 'Patrón de sentadilla, bisagra de cadera y estabilidad central.',
    descEn: 'Squat pattern, hip hinge, and core stability.',
    estimatedMinutes: 60,
    scheduledDays: [3, 6],
    exercises: [
      {
        exerciseId: 'barbell_back_squat',
        targetSets: 3,
        targetRepsMin: 5,
        targetRepsMax: 8,
        restSeconds: 180,
        weightIncrementKg: 2.5,
        progressionRule: 'linear',
        baseWeightKg: 95,
        progressionStepKg: 2.5,
        baseReps: 6,
      },
      {
        exerciseId: 'romanian_deadlift',
        targetSets: 3,
        targetRepsMin: 8,
        targetRepsMax: 10,
        restSeconds: 150,
        weightIncrementKg: 2.5,
        progressionRule: 'linear',
        baseWeightKg: 85,
        progressionStepKg: 2.5,
        baseReps: 8,
      },
      {
        exerciseId: 'leg_press',
        targetSets: 3,
        targetRepsMin: 10,
        targetRepsMax: 14,
        restSeconds: 150,
        weightIncrementKg: 5,
        progressionRule: 'double',
        baseWeightKg: 140,
        progressionStepKg: 5,
        baseReps: 12,
      },
      {
        exerciseId: 'front_plank',
        targetSets: 3,
        targetRepsMin: 45,
        targetRepsMax: 60,
        restSeconds: 60,
        weightIncrementKg: 0,
        progressionRule: 'double',
        baseWeightKg: null,
        progressionStepKg: 0,
        baseReps: null,
        baseDurationSeconds: 50,
      },
    ],
  },
];

interface DemoSessionSchedule {
  id: string;
  routineKey: 'push' | 'pull' | 'legs';
  hoursAgo: number;
  durationMinutes: number;
  energyLevel: number;
  progressionTier: 0 | 1;
}

// 6 sesiones completadas en los últimos 14 días, incluyendo ~14h, ~40h y ~68h atrás
const DEMO_SESSIONS: DemoSessionSchedule[] = [
  { id: 'demo-session-1', routineKey: 'push', hoursAgo: 14, durationMinutes: 54, energyLevel: 4, progressionTier: 1 },
  { id: 'demo-session-2', routineKey: 'pull', hoursAgo: 40, durationMinutes: 52, energyLevel: 4, progressionTier: 1 },
  { id: 'demo-session-3', routineKey: 'legs', hoursAgo: 68, durationMinutes: 58, energyLevel: 3, progressionTier: 1 },
  { id: 'demo-session-4', routineKey: 'push', hoursAgo: 120, durationMinutes: 50, energyLevel: 4, progressionTier: 0 },
  { id: 'demo-session-5', routineKey: 'pull', hoursAgo: 192, durationMinutes: 51, energyLevel: 5, progressionTier: 0 },
  { id: 'demo-session-6', routineKey: 'legs', hoursAgo: 264, durationMinutes: 56, energyLevel: 4, progressionTier: 0 },
];

function buildDefaultSettings(
  language: AppLanguage,
  currentSettings?: Partial<BackupUserSettingsRow>
): BackupUserSettingsRow {
  return {
    id: 1,
    weight_unit: currentSettings?.weight_unit === 'lb' ? 'lb' : 'kg',
    language,
    default_rest_seconds: currentSettings?.default_rest_seconds ?? 90,
    recovery_factor: currentSettings?.recovery_factor ?? 1.0,
    current_bodyweight_kg: currentSettings?.current_bodyweight_kg ?? 76,
    body_map_gender: currentSettings?.body_map_gender === 'female' ? 'female' : 'male',
    available_equipment:
      currentSettings?.available_equipment ??
      JSON.stringify(['barbell', 'dumbbell', 'cable', 'machine', 'body only']),
    rest_sound_enabled: currentSettings?.rest_sound_enabled ?? 1,
    rest_vibration_enabled: currentSettings?.rest_vibration_enabled ?? 1,
  };
}

/**
 * Construye un BackupPayload realista y autovalidado para el modo de Datos de Demostración.
 */
export function buildDemoBackupPayload(options: BuildDemoBackupOptions): BackupPayload {
  const { language, nowMs = Date.now(), currentSettings } = options;
  const isEn = language === 'en';
  const settingsRow = buildDefaultSettings(language, currentSettings);

  const routines: BackupRoutineRow[] = [];
  const routineExercises: BackupRoutineExerciseRow[] = [];
  const routineByKey = new Map<string, DemoRoutineTemplate>();

  DEMO_ROUTINES.forEach((tpl, rIdx) => {
    routineByKey.set(tpl.key, tpl);
    const createdAt = nowMs - 21 * 24 * HOUR_MS + rIdx * HOUR_MS;
    routines.push({
      id: tpl.id,
      name: isEn ? tpl.nameEn : tpl.nameEs,
      description: isEn ? tpl.descEn : tpl.descEs,
      estimated_minutes: tpl.estimatedMinutes,
      scheduled_days: JSON.stringify(tpl.scheduledDays),
      sort_order: rIdx,
      created_at: createdAt,
      updated_at: createdAt,
    });

    tpl.exercises.forEach((ex, exIdx) => {
      routineExercises.push({
        id: `${tpl.id}-ex-${exIdx + 1}`,
        routine_id: tpl.id,
        exercise_id: ex.exerciseId,
        sort_order: exIdx,
        superset_group: null,
        target_sets: ex.targetSets,
        target_reps_min: ex.targetRepsMin,
        target_reps_max: ex.targetRepsMax,
        rest_seconds: ex.restSeconds,
        progression_rule: ex.progressionRule,
        weight_increment_kg: ex.weightIncrementKg,
        notes: null,
      });
    });
  });

  const workoutSessions: BackupWorkoutSessionRow[] = [];
  const workoutExercises: BackupWorkoutExerciseRow[] = [];
  const workoutSets: BackupWorkoutSetRow[] = [];

  for (const spec of DEMO_SESSIONS) {
    const tpl = routineByKey.get(spec.routineKey);
    if (!tpl) continue;

    const finishedAt = nowMs - spec.hoursAgo * HOUR_MS;
    const startedAt = finishedAt - spec.durationMinutes * MIN_MS;

    workoutSessions.push({
      id: spec.id,
      routine_id: tpl.id,
      name: isEn ? tpl.nameEn : tpl.nameEs,
      started_at: startedAt,
      finished_at: finishedAt,
      energy_level: spec.energyLevel,
      available_minutes: tpl.estimatedMinutes,
      bodyweight_kg: settingsRow.current_bodyweight_kg ?? 76,
      notes: null,
    });

    tpl.exercises.forEach((ex, exIdx) => {
      const weId = `${spec.id}-we-${exIdx + 1}`;
      workoutExercises.push({
        id: weId,
        session_id: spec.id,
        exercise_id: ex.exerciseId,
        substituted_from_id: null,
        sort_order: exIdx,
        superset_group: null,
        notes: null,
      });

      for (let sIdx = 0; sIdx < ex.targetSets; sIdx += 1) {
        const setNumber = sIdx + 1;
        const completedAt = startedAt + (exIdx * 12 + setNumber * 3) * MIN_MS;
        const weightKg =
          ex.baseWeightKg !== null
            ? ex.baseWeightKg + spec.progressionTier * ex.progressionStepKg
            : null;
        const reps =
          ex.baseReps !== null
            ? Math.max(1, ex.baseReps + (spec.progressionTier === 1 && sIdx === 0 ? 1 : 0))
            : null;
        const durationSeconds =
          ex.baseDurationSeconds != null
            ? ex.baseDurationSeconds + spec.progressionTier * 10
            : null;

        workoutSets.push({
          id: `${weId}-set-${setNumber}`,
          workout_exercise_id: weId,
          exercise_id: ex.exerciseId,
          set_number: setNumber,
          set_type: 'normal',
          weight_kg: weightKg,
          reps,
          rir: 2,
          duration_seconds: durationSeconds,
          is_completed: 1,
          completed_at: completedAt,
        });
      }
    });
  }

  const data: BackupData = {
    user_settings: [settingsRow],
    custom_exercises: [],
    custom_exercise_muscles: [],
    routines,
    routine_exercises: routineExercises,
    workout_sessions: workoutSessions,
    workout_exercises: workoutExercises,
    workout_sets: workoutSets,
  };

  const nowDate = new Date(nowMs);
  const validation = parseAndValidateBackup(serializeBackup(data, nowDate));
  if (!validation.ok) {
    throw new Error(`Invalid demo backup payload: ${validation.error}`);
  }

  return {
    schema_version: BACKUP_SCHEMA_VERSION,
    exported_at: nowDate.toISOString(),
    app_version: BACKUP_APP_VERSION,
    data: validation.payload.data,
  };
}
