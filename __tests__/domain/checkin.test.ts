import { adaptRoutineForCheckin, type CheckinRoutineItemInput } from '@/domain/checkin';

const BASE_ITEMS: CheckinRoutineItemInput[] = [
  {
    exercise_id: 'barbell_back_squat',
    exercise_name_es: 'Sentadilla',
    target_sets: 4,
    target_reps_min: 6,
    rest_seconds: 180,
    mechanic: 'compound',
    tracking_type: 'weight_reps',
    category: 'strength',
  },
  {
    exercise_id: 'romanian_deadlift',
    exercise_name_es: 'Peso muerto rumano',
    target_sets: 3,
    target_reps_min: 8,
    rest_seconds: 150,
    mechanic: 'compound',
    tracking_type: 'weight_reps',
    category: 'strength',
  },
  {
    exercise_id: 'leg_extension',
    exercise_name_es: 'Extensión de cuádriceps',
    target_sets: 3,
    target_reps_min: 10,
    rest_seconds: 90,
    mechanic: 'isolation',
    tracking_type: 'weight_reps',
    category: 'strength',
  },
  {
    exercise_id: 'standing_calf_raise',
    exercise_name_es: 'Gemelos',
    target_sets: 3,
    target_reps_min: 12,
    rest_seconds: 90,
    mechanic: 'isolation',
    tracking_type: 'weight_reps',
    category: 'strength',
  },
];

describe('checkin adaptation', () => {
  test('energía 1 reduce series ~40% y suma +30s descanso sin mutar entrada', () => {
    const res = adaptRoutineForCheckin(BASE_ITEMS, { energyLevel: 1, availableMinutes: 90 });
    expect(BASE_ITEMS[0].target_sets).toBe(4);
    expect(res.items[0].target_sets).toBe(2); // round(4*0.6)=2
    expect(res.items[0].rest_seconds).toBe(210);
    expect(res.omittedCount).toBe(0);
  });

  test('energía 5 añade +1 serie a compuestos si cabe en el tiempo disponible', () => {
    const res = adaptRoutineForCheckin(BASE_ITEMS, { energyLevel: 5, availableMinutes: 90 });
    expect(res.items[0].target_sets).toBe(5);
    expect(res.items[1].target_sets).toBe(4);
    expect(res.items[2].target_sets).toBe(3); // aislamiento no sube
  });

  test('restricción de tiempo recorta descansos a 60s y marca últimos aislamientos como omitibles', () => {
    const res = adaptRoutineForCheckin(BASE_ITEMS, { energyLevel: 3, availableMinutes: 25 });
    expect(res.restTrimmed).toBe(true);
    expect(res.omittedCount).toBeGreaterThanOrEqual(1);
    // Los compuestos principales se preservan
    expect(res.items[0].omittedByTime).toBe(false);
    expect(res.items[3].omittedByTime).toBe(true);
  });
});
