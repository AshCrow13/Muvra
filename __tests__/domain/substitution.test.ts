import {
  DISCOMFORT_SAFETY_NOTE,
  rankExerciseSubstitutes,
  type SubstitutableExercise,
} from '@/domain/substitution';

const CATALOG: SubstitutableExercise[] = [
  {
    id: 'barbell_bench_press',
    name_es: 'Press banca barra',
    equipment: 'barbell',
    force: 'push',
    mechanic: 'compound',
    tracking_type: 'weight_reps',
    movement_pattern: 'push_horizontal',
    muscles: [{ muscle_id: 'chest', role: 'primary' }],
  },
  {
    id: 'incline_dumbbell_press',
    name_es: 'Press inclinado mancuernas',
    equipment: 'dumbbell',
    force: 'push',
    mechanic: 'compound',
    tracking_type: 'weight_reps',
    movement_pattern: 'push_horizontal',
    muscles: [{ muscle_id: 'chest', role: 'primary' }],
  },
  {
    id: 'push_up',
    name_es: 'Flexiones',
    equipment: 'body only',
    force: 'push',
    mechanic: 'compound',
    tracking_type: 'bodyweight_reps',
    movement_pattern: 'push_horizontal',
    muscles: [{ muscle_id: 'chest', role: 'primary' }],
  },
  {
    id: 'dumbbell_fly',
    name_es: 'Aperturas mancuernas',
    equipment: 'dumbbell',
    force: 'push',
    mechanic: 'isolation',
    tracking_type: 'weight_reps',
    movement_pattern: 'isolation_upper',
    muscles: [{ muscle_id: 'chest', role: 'primary' }],
  },
  {
    id: 'archived_press',
    name_es: 'Press archivado',
    equipment: 'machine',
    force: 'push',
    mechanic: 'compound',
    tracking_type: 'weight_reps',
    movement_pattern: 'push_horizontal',
    is_archived: true,
    muscles: [{ muscle_id: 'chest', role: 'primary' }],
  },
  {
    id: 'lat_pulldown',
    name_es: 'Jalón al pecho',
    equipment: 'cable',
    force: 'pull',
    mechanic: 'compound',
    tracking_type: 'weight_reps',
    movement_pattern: 'pull_vertical',
    muscles: [{ muscle_id: 'lats', role: 'primary' }],
  },
];

describe('substitution ranking', () => {
  test('excluye actual, archivados, activos y distinto músculo primario, y ordena por similitud', () => {
    const res = rankExerciseSubstitutes(CATALOG[0], CATALOG, {
      activeExerciseIds: ['barbell_bench_press'],
    });
    const ids = res.map((r) => r.exercise.id);
    expect(ids).not.toContain('barbell_bench_press');
    expect(ids).not.toContain('archived_press');
    expect(ids).not.toContain('lat_pulldown');
    expect(ids[0]).toBe('incline_dumbbell_press'); // mayor score (9 pts)
  });

  test('respeta availableEquipment permitiendo siempre body only', () => {
    const res = rankExerciseSubstitutes(CATALOG[0], CATALOG, {
      availableEquipment: ['cable'], // no hay cable de pecho, pero sí body only
    });
    expect(res.map((r) => r.exercise.id)).toEqual(['push_up']);
    expect(DISCOMFORT_SAFETY_NOTE.length).toBeGreaterThan(20);
  });
});
