import {
  checkDeloadAdvisory,
  evaluateExerciseProgression,
} from '@/domain/progression';

describe('progression & deload advisory', () => {
  test('doble progresión sube peso cuando todas las series alcanzan targetRepsMax', () => {
    const hitMax = evaluateExerciseProgression({
      trackingType: 'weight_reps',
      rule: 'double',
      targetRepsMin: 8,
      targetRepsMax: 12,
      weightIncrementKg: 2.5,
      weightUnit: 'kg',
      recentSessions: [
        [
          { set_type: 'working', weight_kg: 60, reps: 12, duration_seconds: null, is_completed: true },
          { set_type: 'working', weight_kg: 60, reps: 12, duration_seconds: null, is_completed: true },
        ],
      ],
    });
    expect(hitMax.status).toBe('increase');
    expect(hitMax.suggestedWeightKg).toBe(62.5);
    expect(hitMax.suggestedReps).toBe(8);

    const partial = evaluateExerciseProgression({
      trackingType: 'weight_reps',
      rule: 'double',
      targetRepsMin: 8,
      targetRepsMax: 12,
      weightIncrementKg: 2.5,
      weightUnit: 'lb',
      recentSessions: [
        [
          { set_type: 'working', weight_kg: 60, reps: 12, duration_seconds: null, is_completed: true },
          { set_type: 'working', weight_kg: 60, reps: 10, duration_seconds: null, is_completed: true },
        ],
      ],
    });
    expect(partial.status).toBe('reps');
  });

  test('progresión lineal detecta estancamiento tras 2 sesiones consecutivas bajo mínimo', () => {
    const res = evaluateExerciseProgression({
      trackingType: 'weight_reps',
      rule: 'linear',
      targetRepsMin: 5,
      targetRepsMax: 5,
      weightIncrementKg: 2.5,
      weightUnit: 'kg',
      recentSessions: [
        [{ set_type: 'working', weight_kg: 100, reps: 4, duration_seconds: null, is_completed: true }],
        [{ set_type: 'working', weight_kg: 100, reps: 4, duration_seconds: null, is_completed: true }],
      ],
    });
    expect(res.status).toBe('deload');
    expect(res.suggestedWeightKg).toBe(90);
  });

  test('assisted_bodyweight aplica progresión invertida y migra a libre al llegar a 0 kg', () => {
    const reduce = evaluateExerciseProgression({
      trackingType: 'assisted_bodyweight',
      rule: 'double',
      targetRepsMin: 8,
      targetRepsMax: 10,
      weightIncrementKg: 2.5,
      weightUnit: 'kg',
      recentSessions: [
        [
          { set_type: 'working', weight_kg: 15, reps: 10, duration_seconds: null, is_completed: true },
          { set_type: 'working', weight_kg: 15, reps: 10, duration_seconds: null, is_completed: true },
        ],
      ],
    });
    expect(reduce.status).toBe('increase');
    expect(reduce.suggestedWeightKg).toBe(12.5);

    const migrate = evaluateExerciseProgression({
      trackingType: 'assisted_bodyweight',
      rule: 'double',
      targetRepsMin: 8,
      targetRepsMax: 10,
      weightIncrementKg: 2.5,
      weightUnit: 'kg',
      recentSessions: [
        [{ set_type: 'working', weight_kg: 2.5, reps: 10, duration_seconds: null, is_completed: true }],
      ],
    });
    expect(migrate.status).toBe('migrate_unassisted');
    expect(migrate.suggestedWeightKg).toBe(0);
  });

  test('checkDeloadAdvisory activa aviso con 3 energías <= 2 o >= 2 ejercicios estancados', () => {
    expect(checkDeloadAdvisory([2, 1, 2, 4], 0)).not.toBeNull();
    expect(checkDeloadAdvisory([4, 4, 4], 2)).not.toBeNull();
    expect(checkDeloadAdvisory([4, 3, 2], 1)).toBeNull();
  });
});
