import { estimateOneRepMax } from '@/domain/oneRepMax';

describe('estimateOneRepMax (Epley)', () => {
  test('calcula 1RM para weight_reps en rango válido 1..12', () => {
    expect(estimateOneRepMax({ trackingType: 'weight_reps', weightKg: 100, reps: 1 })).toBe(100);
    expect(estimateOneRepMax({ trackingType: 'weight_reps', weightKg: 100, reps: 6 })).toBe(120);
    expect(estimateOneRepMax({ trackingType: 'weight_reps', weightKg: 80, reps: 12 })).toBe(112);
  });

  test('devuelve null fuera de 1..12 o en duration', () => {
    expect(estimateOneRepMax({ trackingType: 'weight_reps', weightKg: 80, reps: 0 })).toBeNull();
    expect(estimateOneRepMax({ trackingType: 'weight_reps', weightKg: 80, reps: 15 })).toBeNull();
    expect(estimateOneRepMax({ trackingType: 'duration', weightKg: null, reps: 10 })).toBeNull();
  });

  test('maneja bodyweight_reps y assisted_bodyweight según peso corporal', () => {
    expect(
      estimateOneRepMax({ trackingType: 'bodyweight_reps', weightKg: 10, reps: 6, bodyweightKg: 70 })
    ).toBe(96);
    expect(
      estimateOneRepMax({ trackingType: 'bodyweight_reps', weightKg: null, reps: 8, bodyweightKg: null })
    ).toBeNull();
    expect(
      estimateOneRepMax({
        trackingType: 'assisted_bodyweight',
        weightKg: 20,
        reps: 10,
        bodyweightKg: 80,
      })
    ).toBe(80);
    expect(
      estimateOneRepMax({
        trackingType: 'assisted_bodyweight',
        weightKg: 85,
        reps: 10,
        bodyweightKg: 80,
      })
    ).toBeNull();
  });
});
