import {
  BACKUP_SCHEMA_VERSION,
  parseAndValidateBackup,
  serializeBackup,
  type BackupData,
} from '@/domain/backup';

const SAMPLE_DATA: BackupData = {
  user_settings: [
    {
      id: 1,
      weight_unit: 'kg',
      default_rest_seconds: 120,
      recovery_factor: 1.0,
      current_bodyweight_kg: 78.5,
      body_map_gender: 'male',
      available_equipment: '["barbell","dumbbell"]',
      rest_sound_enabled: 1,
      rest_vibration_enabled: 1,
    },
  ],
  custom_exercises: [
    {
      id: 'custom_1',
      name: 'Remo en máquina T',
      name_es: 'Remo en máquina T',
      force: 'pull',
      level: 'beginner',
      mechanic: 'compound',
      equipment: 'machine',
      category: 'strength',
      tracking_type: 'weight_reps',
      movement_pattern: 'pull_horizontal',
      load_input_mode: 'total',
      instructions: '["Remo controlado."]',
      common_mistakes: '[]',
      images: '[]',
      default_rest_seconds: 90,
      default_weight_increment_kg: 2.5,
      fatigue_multiplier: 1.0,
      is_archived: 0,
    },
  ],
  custom_exercise_muscles: [
    {
      exercise_id: 'custom_1',
      muscle_id: 'middle back',
      role: 'primary',
      activation_factor: 1.0,
    },
  ],
  routines: [
    {
      id: 'r1',
      name: 'Torso A',
      description: 'Plan fuerza',
      estimated_minutes: 55,
      scheduled_days: '[1,4]',
      sort_order: 0,
      created_at: 1700000000000,
      updated_at: 1700000000000,
    },
  ],
  routine_exercises: [
    {
      id: 're1',
      routine_id: 'r1',
      exercise_id: 'barbell_bench_press',
      sort_order: 0,
      superset_group: null,
      target_sets: 3,
      target_reps_min: 6,
      target_reps_max: 10,
      rest_seconds: 150,
      progression_rule: 'double',
      weight_increment_kg: 2.5,
      notes: null,
    },
  ],
  workout_sessions: [
    {
      id: 's1',
      routine_id: 'r1',
      name: 'Torso A',
      started_at: 1700000100000,
      finished_at: 1700003700000,
      energy_level: 4,
      available_minutes: 60,
      bodyweight_kg: 78.5,
      notes: null,
    },
  ],
  workout_exercises: [
    {
      id: 'we1',
      session_id: 's1',
      exercise_id: 'incline_dumbbell_press',
      substituted_from_id: 'barbell_bench_press',
      sort_order: 0,
      superset_group: null,
      notes: null,
    },
  ],
  workout_sets: [
    {
      id: 'st1',
      workout_exercise_id: 'we1',
      exercise_id: 'incline_dumbbell_press',
      set_number: 1,
      set_type: 'working',
      weight_kg: 28,
      reps: 10,
      rir: 2,
      duration_seconds: null,
      is_completed: 1,
      completed_at: 1700001000000,
    },
  ],
};

describe('backup serialization & validation', () => {
  test('round-trip conserva todas las tablas y genera resumen exacto', () => {
    const fixedDate = new Date('2026-12-15T20:00:00.000Z');
    const json = serializeBackup(SAMPLE_DATA, fixedDate);
    const res = parseAndValidateBackup(json);

    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.payload.schema_version).toBe(BACKUP_SCHEMA_VERSION);
    expect(res.payload.exported_at).toBe('2026-12-15T20:00:00.000Z');
    expect(res.payload.data).toEqual(SAMPLE_DATA);
    expect(res.summary).toEqual({
      exportedAt: '2026-12-15T20:00:00.000Z',
      routinesCount: 1,
      sessionsCount: 1,
      setsCount: 1,
      customExercisesCount: 1,
    });
  });

  test('rechaza JSON malformado y schema_version no soportado', () => {
    expect(parseAndValidateBackup('{mal')).toEqual({
      ok: false,
      error: expect.stringContaining('JSON válido'),
    });

    const badVer = JSON.stringify({ schema_version: 99, data: SAMPLE_DATA });
    const res = parseAndValidateBackup(badVer);
    expect(res.ok).toBe(false);
  });

  test('rechaza integridad referencial rota (sets o routine_exercises huérfanos)', () => {
    const brokenSets: BackupData = {
      ...SAMPLE_DATA,
      workout_sets: [
        {
          ...SAMPLE_DATA.workout_sets[0],
          workout_exercise_id: 'inexistente',
        },
      ],
    };
    const resSets = parseAndValidateBackup(serializeBackup(brokenSets));
    expect(resSets.ok).toBe(false);

    const brokenRoutineEx: BackupData = {
      ...SAMPLE_DATA,
      routine_exercises: [
        {
          ...SAMPLE_DATA.routine_exercises[0],
          routine_id: 'r_inexistente',
        },
      ],
    };
    const resRoutine = parseAndValidateBackup(serializeBackup(brokenRoutineEx));
    expect(resRoutine.ok).toBe(false);
  });

  test('rechaza IDs inexistentes contra catálogo seed y sesiones con routine_id huérfano (MUV-02)', () => {
    const unknownMuscle: BackupData = {
      ...SAMPLE_DATA,
      custom_exercise_muscles: [
        {
          ...SAMPLE_DATA.custom_exercise_muscles[0],
          muscle_id: 'musculo_inexistente',
        },
      ],
    };
    expect(parseAndValidateBackup(serializeBackup(unknownMuscle)).ok).toBe(false);

    const unknownRoutineExercise: BackupData = {
      ...SAMPLE_DATA,
      routine_exercises: [
        {
          ...SAMPLE_DATA.routine_exercises[0],
          exercise_id: 'ejercicio_inexistente',
        },
      ],
    };
    expect(parseAndValidateBackup(serializeBackup(unknownRoutineExercise)).ok).toBe(false);

    const orphanSessionRoutine: BackupData = {
      ...SAMPLE_DATA,
      workout_sessions: [
        {
          ...SAMPLE_DATA.workout_sessions[0],
          routine_id: 'rutina_fantasma',
        },
      ],
    };
    expect(parseAndValidateBackup(serializeBackup(orphanSessionRoutine)).ok).toBe(false);

    const unknownSetExercise: BackupData = {
      ...SAMPLE_DATA,
      workout_sets: [
        {
          ...SAMPLE_DATA.workout_sets[0],
          exercise_id: 'ejercicio_inexistente',
        },
      ],
    };
    expect(parseAndValidateBackup(serializeBackup(unknownSetExercise)).ok).toBe(false);
  });

  test('soporta mensajes de error en inglés cuando lang="en" (MUV-05)', () => {
    const res = parseAndValidateBackup('{mal', 'en');
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toContain('valid JSON');
    }
  });
});
