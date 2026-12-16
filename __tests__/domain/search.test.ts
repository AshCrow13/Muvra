import { matchesExerciseQuery, normalizeSearchText } from '@/domain/search';

describe('bilingual search & regional synonyms', () => {
  test('normaliza acentos y mayúsculas', () => {
    expect(normalizeSearchText('  Sentadilla Búlgara  ')).toBe('sentadilla bulgara');
  });

  test('encuentra ejercicios en español, inglés y sinónimos LATAM/ES', () => {
    const calf = { name: 'Standing Machine Calf Raise', name_es: 'Elevación de talones de pie en máquina' };
    const skull = { name: 'EZ-Bar Skull Crusher', name_es: 'Press francés con barra Z' };
    const lunge = { name: 'Dumbbell Walking Lunges', name_es: 'Zancadas caminando con mancuernas' };

    expect(matchesExerciseQuery(calf, 'pantorrillas')).toBe(true);
    expect(matchesExerciseQuery(skull, 'rompecraneos')).toBe(true);
    expect(matchesExerciseQuery(lunge, 'estocadas')).toBe(true);
    expect(matchesExerciseQuery(lunge, 'lunges')).toBe(true);
    expect(matchesExerciseQuery(calf, 'biceps')).toBe(false);

    const kb = { name: 'Two-Hand Kettlebell Swing', name_es: 'Balanceo con kettlebell' };
    const band = { name: 'Resistance Band Chest Press', name_es: 'Press de pecho con banda elástica' };
    const rope = { name: 'Jump Rope', name_es: 'Salto a la comba' };
    const stretch = { name: 'Hamstring Stretch', name_es: 'Estiramiento de isquiotibiales' };
    const dip = { name: 'Parallel Bar Dip', name_es: 'Fondos en paralelas' };

    expect(matchesExerciseQuery(kb, 'pesa rusa')).toBe(true);
    expect(matchesExerciseQuery(band, 'liga')).toBe(true);
    expect(matchesExerciseQuery(rope, 'soga')).toBe(true);
    expect(matchesExerciseQuery(stretch, 'elongación')).toBe(true);
    expect(matchesExerciseQuery(dip, 'dips')).toBe(true);
  });
});
