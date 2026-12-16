import {
  exportDatabaseBackup,
  importDatabaseBackup,
} from '@/db/repositories/backupRepository.web';
import {
  createCustomExercise,
  getExerciseById,
  listExercises,
} from '@/db/repositories/exerciseRepository.web';
import {
  getRoutineWithExercises,
  listRoutines,
  saveRoutine,
} from '@/db/repositories/routineRepository.web';
import {
  getSettings,
  updateSettings,
} from '@/db/repositories/settingsRepository.web';
import {
  addSet,
  finishSession,
  getSessionDetail,
  listCompletedSessions,
  listCompletedSetsForAnalytics,
  listCompletedSetsForCsvExport,
  startSessionFromRoutine,
  substituteExerciseInSession,
  updateSet,
} from '@/db/repositories/workoutRepository.web';
import { getWebState } from '@/db/webStore';
import { parseAndValidateBackup } from '@/domain/backup';
import { buildWorkoutHistoryCsv } from '@/domain/csvExport';
import { calculateMuscleFatigue } from '@/domain/fatigue';

describe('end-to-end workout lifecycle integration (web store repositories)', () => {
  beforeEach(() => {
    const state = getWebState();
    state.customExercises = [];
    state.routines = [];
    state.sessions = [];
    state.settings = {
      id: 1,
      weight_unit: 'kg',
      language: 'es',
      default_rest_seconds: 90,
      recovery_factor: 1.0,
      current_bodyweight_kg: null,
      body_map_gender: 'male',
      available_equipment: [],
      rest_sound_enabled: true,
      rest_vibration_enabled: true,
      catalog_seed_version: 4,
    };
  });

  it('persists settings, custom exercise, superset routine, session execution, CSV export, and JSON backup round-trip', () => {
    // 1. Update settings
    updateSettings({
      language: 'en',
      weight_unit: 'lb',
      current_bodyweight_kg: 75,
    });
    expect(getSettings().language).toBe('en');
    expect(getSettings().weight_unit).toBe('lb');

    // 2. Create custom exercise
    const customId = createCustomExercise({
      name_es: 'Remo unilateral en máquina',
      primary_muscle_id: 'lats',
      equipment: 'machine',
      tracking_type: 'weight_reps',
      load_input_mode: 'per_side',
      movement_pattern: 'pull_horizontal',
    });
    expect(getExerciseById(customId)?.name_es).toBe('Remo unilateral en máquina');

    // 3. Save routine with A1/A2 superset
    const routineId = saveRoutine({
      name: 'Upper Power',
      estimated_minutes: 50,
      scheduled_days: [1, 4],
      items: [
        {
          exercise_id: 'barbell_bench_press',
          superset_group: 'A',
          target_sets: 2,
          target_reps_min: 6,
          target_reps_max: 10,
          rest_seconds: 120,
          progression_rule: 'double',
          weight_increment_kg: 2.5,
        },
        {
          exercise_id: customId,
          superset_group: 'A',
          target_sets: 2,
          target_reps_min: 8,
          target_reps_max: 12,
          rest_seconds: 120,
          progression_rule: 'double',
          weight_increment_kg: 2.5,
        },
      ],
    });
    const savedRoutine = getRoutineWithExercises(routineId);
    expect(savedRoutine?.items[0].superset_group).toBe('A');
    expect(savedRoutine?.items[1].superset_group).toBe('A');

    // 4. Start session, log sets, substitute second exercise, and finish
    const sessionId = startSessionFromRoutine(routineId, {
      energyLevel: 4,
      availableMinutes: 50,
    });
    let detail = getSessionDetail(sessionId);
    expect(detail?.items).toHaveLength(2);
    expect(detail?.items[0].exercise_name).toBe('Barbell Bench Press');
    expect(detail?.items[0].superset_group).toBe('A');

    const firstSet = detail!.items[0].sets[0];
    updateSet(firstSet.id, {
      weight_kg: 80,
      reps: 8,
      rir: 2,
      is_completed: true,
      completed_at: Date.now(),
    });
    addSet(detail!.items[0].id, 'barbell_bench_press');

    substituteExerciseInSession(detail!.items[1].id, 'seated_cable_row', false);
    detail = getSessionDetail(sessionId);
    expect(detail?.items[1].exercise_id).toBe('seated_cable_row');

    finishSession(sessionId);

    // 5. Verify analytics, fatigue, and CSV export
    expect(listCompletedSessions(10)).toHaveLength(1);
    const analytics = listCompletedSetsForAnalytics(Date.now() - 86_400_000);
    expect(analytics).toHaveLength(1);
    const fatigue = calculateMuscleFatigue(analytics, [
      { id: 'chest', name_es: 'Pectorales', svg_slug: 'chest', base_recovery_hours: 48 },
    ]);
    expect(fatigue[0].fatiguePercent).toBeGreaterThan(0);

    const csvRows = listCompletedSetsForCsvExport(75);
    const csv = buildWorkoutHistoryCsv(csvRows, 'lb');
    expect(csv).toContain('Barbell Bench Press');
    expect(csv).toContain(',80,176.5,lb,8,2,');

    // 6. Export JSON backup, wipe state, restore, and verify parity
    const backupJson = exportDatabaseBackup();
    const parsed = parseAndValidateBackup(backupJson);
    expect(parsed.ok).toBe(true);

    const state = getWebState();
    state.customExercises = [];
    state.routines = [];
    state.sessions = [];
    updateSettings({ language: 'es', weight_unit: 'kg' });

    if (parsed.ok) {
      importDatabaseBackup(parsed.payload);
    }

    expect(getSettings().language).toBe('en');
    expect(getSettings().weight_unit).toBe('lb');
    expect(listRoutines()).toHaveLength(1);
    expect(listCompletedSessions(10)).toHaveLength(1);
    expect(listExercises().some((e) => e.id === customId)).toBe(true);
  });
});
