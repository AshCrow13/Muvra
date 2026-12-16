import musclesSeed from '@/data/muscles.seed.json';
import {
  parseAndValidateBackup,
  serializeBackup,
} from '@/domain/backup';
import {
  formatDayNames,
  getDayLetter,
  getMonthLabel,
} from '@/domain/calendar';
import { adaptRoutineForCheckin } from '@/domain/checkin';
import {
  checkDeloadAdvisory,
  evaluateExerciseProgression,
} from '@/domain/progression';
import {
  getDiscomfortSafetyNote,
  rankExerciseSubstitutes,
  type SubstitutableExercise,
} from '@/domain/substitution';
import { getLoadUnitLabel } from '@/domain/units';
import { getPredefinedPlans, PREDEFINED_PLANS } from '@/domain/predefinedPlans';
import {
  en,
  es,
  getEquipmentLabel,
  getExerciseName,
  getMuscleName,
  MUSCLE_NAMES_EN,
  translate,
} from '@/i18n/translations';

describe('i18n translations and bilingual domain helpers', () => {
  it('maintains 100% key parity between es and en dictionaries', () => {
    const esKeys = Object.keys(es).sort();
    const enKeys = Object.keys(en).sort();
    expect(enKeys).toEqual(esKeys);

    for (const key of esKeys) {
      const k = key as keyof typeof es;
      expect(typeof en[k]).toBe('string');
      expect(en[k].trim().length).toBeGreaterThan(0);
      if (k !== 'exercise.cuesEsNote') {
        expect(es[k].trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('interpolates placeholders in both languages', () => {
    expect(translate('es', 'home.myRoutines', { count: 4 })).toBe(
      'Mis rutinas (4)'
    );
    expect(translate('en', 'home.myRoutines', { count: 4 })).toBe(
      'My routines (4)'
    );
    expect(translate('en', 'workout.colAssist', { unit: 'lb' })).toBe(
      'Assist (lb)'
    );
  });

  it('resolves exercise names and all 17 seed muscle names in English', () => {
    expect(
      getExerciseName(
        { name: 'Barbell Bench Press', name_es: 'Press de banca con barra' },
        'en'
      )
    ).toBe('Barbell Bench Press');
    expect(
      getExerciseName(
        { name: 'Barbell Bench Press', name_es: 'Press de banca con barra' },
        'es'
      )
    ).toBe('Press de banca con barra');

    for (const m of musclesSeed) {
      expect(MUSCLE_NAMES_EN[m.id]).toBeDefined();
      expect(getMuscleName(m.id, m.name_es, 'en')).toBe(MUSCLE_NAMES_EN[m.id]);
      expect(getMuscleName(m.id, m.name_es, 'es')).toBe(m.name_es);
    }

    expect(getEquipmentLabel('barbell', 'en')).toBe('Barbell');
    expect(getEquipmentLabel('barbell', 'es')).toBe('Barra');
  });

  it('localizes calendar, checkin, progression, substitution, and units in English without clinical terms', () => {
    expect(getDayLetter(1, 'en')).toBe('M');
    expect(getDayLetter(3, 'en')).toBe('W');
    expect(formatDayNames([1, 3, 5], 'en')).toBe('Mon, Wed, Fri');
    expect(getMonthLabel(2026, 0, 'en')).toBe('January 2026');

    const checkin = adaptRoutineForCheckin(
      [
        {
          exercise_id: 'barbell_bench_press',
          exercise_name: 'Barbell Bench Press',
          exercise_name_es: 'Press de banca con barra',
          target_sets: 3,
          target_reps_min: 8,
          rest_seconds: 120,
          mechanic: 'compound',
          tracking_type: 'weight_reps',
          category: 'strength',
        },
      ],
      { energyLevel: 2, availableMinutes: 45, lang: 'en' }
    );
    expect(checkin.energyNote).toContain('Reduced volume');

    const prog = evaluateExerciseProgression({
      trackingType: 'weight_reps',
      rule: 'double',
      targetRepsMin: 8,
      targetRepsMax: 12,
      weightIncrementKg: 2.5,
      weightUnit: 'kg',
      recentSessions: [
        [
          {
            set_type: 'working',
            weight_kg: 60,
            reps: 12,
            duration_seconds: null,
            is_completed: true,
          },
        ],
      ],
      lang: 'en',
    });
    expect(prog.badgeText).toContain('Add +2.5 kg');

    const deload = checkDeloadAdvisory([1, 2, 1], 0, 'en');
    expect(deload).toContain('deload');

    const safety = getDiscomfortSafetyNote('en');
    expect(safety).toContain('avoid training through sharp pain');
    expect(safety.toLowerCase()).not.toMatch(/diagnos|treat|cure|injury|rehab/);

    const base: SubstitutableExercise = {
      id: 'barbell_bench_press',
      name: 'Barbell Bench Press',
      name_es: 'Press de banca con barra',
      equipment: 'barbell',
      force: 'push',
      mechanic: 'compound',
      tracking_type: 'weight_reps',
      movement_pattern: 'push_horizontal',
      muscles: [{ muscle_id: 'chest', role: 'primary' }],
    };
    const alt: SubstitutableExercise = {
      ...base,
      id: 'dumbbell_bench_press',
      name: 'Dumbbell Bench Press',
      name_es: 'Press de banca con mancuernas',
      equipment: 'dumbbell',
    };
    const ranked = rankExerciseSubstitutes(base, [base, alt], { lang: 'en' });
    expect(ranked[0].reasons).toContain('Same primary muscle');
    expect(getLoadUnitLabel('lb', 'per_dumbbell', 'dumbbell', 'en')).toBe(
      'lb / DB'
    );
  });

  it('preserves optional language in JSON backups and accepts legacy backups without language', () => {
    const jsonWithLang = serializeBackup({
      user_settings: [
        {
          id: 1,
          weight_unit: 'lb',
          language: 'en',
          default_rest_seconds: 90,
          recovery_factor: 1.0,
          current_bodyweight_kg: null,
          body_map_gender: 'male',
          available_equipment: '[]',
          rest_sound_enabled: 1,
          rest_vibration_enabled: 1,
        },
      ],
      custom_exercises: [],
      custom_exercise_muscles: [],
      routines: [],
      routine_exercises: [],
      workout_sessions: [],
      workout_exercises: [],
      workout_sets: [],
    });

    const parsed = parseAndValidateBackup(jsonWithLang);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.payload.data.user_settings[0].language).toBe('en');
    }

    const legacyObj = JSON.parse(jsonWithLang);
    delete legacyObj.data.user_settings[0].language;
    const legacyParsed = parseAndValidateBackup(JSON.stringify(legacyObj));
    expect(legacyParsed.ok).toBe(true);
  });

  it('localizes all 6 predefined plans to English with zero clinical terms', () => {
    const enPlans = getPredefinedPlans('en');
    const esPlans = getPredefinedPlans('es');
    expect(enPlans).toHaveLength(PREDEFINED_PLANS.length);
    expect(esPlans).toEqual(PREDEFINED_PLANS);

    for (let i = 0; i < enPlans.length; i++) {
      expect(enPlans[i].name).not.toBe(PREDEFINED_PLANS[i].name);
      expect(enPlans[i].tagline).not.toBe(PREDEFINED_PLANS[i].tagline);
      expect(enPlans[i].scienceNote.toLowerCase()).not.toMatch(
        /diagnos|treat|cure|injury|rehab/
      );
    }
  });
});
