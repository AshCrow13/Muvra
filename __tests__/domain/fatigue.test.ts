import {
  aggregateFatigueBySlug,
  aggregateVolumeBySlug,
  calculateMuscleFatigue,
  calculateWeeklyFractionalVolume,
  getRirFactor,
  type AnalyticsSetRecord,
  type FatigueMuscleMeta,
} from '@/domain/fatigue';

const MUSCLES: FatigueMuscleMeta[] = [
  { id: 'chest', name_es: 'Pecho / Pectorales', svg_slug: 'chest', base_recovery_hours: 48 },
  { id: 'triceps', name_es: 'Tríceps', svg_slug: 'triceps', base_recovery_hours: 48 },
  { id: 'lats', name_es: 'Dorsales', svg_slug: 'upper-back', base_recovery_hours: 48 },
  { id: 'middle back', name_es: 'Espalda media', svg_slug: 'upper-back', base_recovery_hours: 48 },
  { id: 'quadriceps', name_es: 'Cuádriceps', svg_slug: 'quadriceps', base_recovery_hours: 72 },
  { id: 'forearms', name_es: 'Antebrazos', svg_slug: 'forearm', base_recovery_hours: 36 },
];

const NOW = 1_700_000_000_000;
const HOUR = 3_600_000;

describe('fatigue & weekly fractional volume', () => {
  test('getRirFactor respeta warmup=0, failure/dropset=1.0 y escala RIR', () => {
    expect(getRirFactor(0, 'warmup')).toBe(0);
    expect(getRirFactor(null, 'failure')).toBe(1.0);
    expect(getRirFactor(3, 'dropset')).toBe(1.0);
    expect(getRirFactor(0, 'working')).toBe(1.0);
    expect(getRirFactor(1, 'working')).toBe(0.85);
    expect(getRirFactor(null, 'working')).toBe(0.7);
    expect(getRirFactor(3, 'working')).toBe(0.55);
    expect(getRirFactor(5, 'working')).toBe(0.4);
  });

  test('calibra decaimiento a 24h y 48h, excluye warmup y cardio, y respeta recoveryFactor', () => {
    const sets: AnalyticsSetRecord[] = [
      // Serie estándar hace 24h (fatigue_multiplier=1.0, rir=2 -> 18 * 1 * 1 * 0.7 * 0.5 = 6.3%)
      {
        completed_at: NOW - 24 * HOUR,
        set_type: 'working',
        rir: 2,
        exercise_id: 'barbell_bench_press',
        exercise_name_es: 'Press banca',
        category: 'strength',
        tracking_type: 'weight_reps',
        fatigue_multiplier: 1.0,
        muscles: [
          { muscle_id: 'chest', role: 'primary', activation_factor: 1.0 },
          { muscle_id: 'triceps', role: 'secondary', activation_factor: 0.5 },
        ],
      },
      // Warmup debe ignorarse
      {
        completed_at: NOW - 1 * HOUR,
        set_type: 'warmup',
        rir: 0,
        exercise_id: 'barbell_bench_press',
        exercise_name_es: 'Press banca',
        category: 'strength',
        tracking_type: 'weight_reps',
        fatigue_multiplier: 1.0,
        muscles: [{ muscle_id: 'chest', role: 'primary', activation_factor: 1.0 }],
      },
      // Cardio debe excluirse de fatiga muscular de fuerza
      {
        completed_at: NOW - 1 * HOUR,
        set_type: 'working',
        rir: 2,
        exercise_id: 'stationary_bike_zone2',
        exercise_name_es: 'Bicicleta',
        category: 'cardio',
        tracking_type: 'duration',
        fatigue_multiplier: 0.7,
        muscles: [{ muscle_id: 'quadriceps', role: 'primary', activation_factor: 1.0 }],
      },
    ];

    const res = calculateMuscleFatigue(sets, MUSCLES, { nowMs: NOW, recoveryFactor: 1.0 });
    const chest = res.find((r) => r.muscle_id === 'chest')!;
    const triceps = res.find((r) => r.muscle_id === 'triceps')!;
    const quads = res.find((r) => r.muscle_id === 'quadriceps')!;

    expect(chest.fatiguePercent).toBe(6); // Math.round(6.3)
    expect(chest.estimatedHoursRemaining).toBe(24);
    expect(triceps.fatiguePercent).toBe(3); // Math.round(3.15)
    expect(quads.fatiguePercent).toBe(0);

    // A las 48h con base_recovery_hours=48 y recoveryFactor=1.0 debe llegar a 0%
    const after48 = calculateMuscleFatigue(sets, MUSCLES, {
      nowMs: NOW + 24 * HOUR,
      recoveryFactor: 1.0,
    });
    expect(after48.find((r) => r.muscle_id === 'chest')!.fatiguePercent).toBe(0);

    // Con recoveryFactor=1.5 (72h), a las 48h aún queda fatiga residual
    const slow = calculateMuscleFatigue(sets, MUSCLES, {
      nowMs: NOW + 24 * HOUR,
      recoveryFactor: 1.5,
    });
    expect(slow.find((r) => r.muscle_id === 'chest')!.fatiguePercent).toBeGreaterThan(0);
  });

  test('agrega N:1 por svg_slug usando MAX y calcula volumen fraccional semanal', () => {
    const sets: AnalyticsSetRecord[] = [
      {
        completed_at: NOW - 2 * HOUR,
        set_type: 'working',
        rir: 0,
        exercise_id: 'lat_pulldown',
        exercise_name_es: 'Jalón al pecho',
        category: 'strength',
        tracking_type: 'weight_reps',
        fatigue_multiplier: 1.0,
        muscles: [
          { muscle_id: 'lats', role: 'primary', activation_factor: 1.0 },
          { muscle_id: 'middle back', role: 'secondary', activation_factor: 0.5 },
          { muscle_id: 'forearms', role: 'secondary', activation_factor: 0.25 },
        ],
      },
      // Hace 8 días: fuera de ventana semanal de 7 días
      {
        completed_at: NOW - 8 * 24 * HOUR,
        set_type: 'working',
        rir: 0,
        exercise_id: 'lat_pulldown',
        exercise_name_es: 'Jalón al pecho',
        category: 'strength',
        tracking_type: 'weight_reps',
        fatigue_multiplier: 1.0,
        muscles: [{ muscle_id: 'lats', role: 'primary', activation_factor: 1.0 }],
      },
    ];

    const fatigue = calculateMuscleFatigue(sets, MUSCLES, { nowMs: NOW });
    const slugFatigue = aggregateFatigueBySlug(fatigue);
    const upperBack = slugFatigue.find((s) => s.slug === 'upper-back')!;
    expect(upperBack.value).toBe(fatigue.find((m) => m.muscle_id === 'lats')!.fatiguePercent);

    const volume = calculateWeeklyFractionalVolume(sets, MUSCLES, NOW);
    expect(volume.find((v) => v.muscle_id === 'lats')!.effectiveSets).toBe(1.0);
    expect(volume.find((v) => v.muscle_id === 'middle back')!.effectiveSets).toBe(0.5);
    expect(volume.find((v) => v.muscle_id === 'forearms')!.effectiveSets).toBe(0); // 0.25 < 0.5 => 0

    const slugVol = aggregateVolumeBySlug(volume);
    expect(slugVol.find((s) => s.slug === 'upper-back')!.value).toBe(1.0);
  });
});
