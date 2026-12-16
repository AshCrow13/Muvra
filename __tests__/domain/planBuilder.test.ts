import exercisesSeed from '@/data/exercises.seed.json';
import { buildRecommendedPlan, type PlanExerciseLite } from '@/domain/planBuilder';
import { PREDEFINED_PLANS } from '@/domain/predefinedPlans';

const catalog = exercisesSeed as PlanExerciseLite[];
const validIds = new Set(catalog.map((e) => e.id));

describe('predefinedPlans & planBuilder', () => {
  test('todos los planes predefinidos referencian únicamente exercise_id válidos del catálogo', () => {
    expect(PREDEFINED_PLANS.length).toBe(6);
    for (const plan of PREDEFINED_PLANS) {
      expect(plan.routines.length).toBeGreaterThanOrEqual(3);
      for (const r of plan.routines) {
        expect(r.scheduled_days.length).toBeGreaterThan(0);
        for (const item of r.items) {
          expect(validIds.has(item.exercise_id)).toBe(true);
        }
      }
    }
  });

  test('genera plan de fuerza sin cardio con rangos bajos (4-6 reps)', () => {
    const plan = buildRecommendedPlan(
      {
        goal: 'strength',
        daysPerWeek: 4,
        level: 'intermediate',
        equipment: 'full_gym',
        includeCardio: false,
      },
      catalog
    );
    expect(plan.routines).toHaveLength(4);
    expect(plan.weeklyCardioMinutesTarget).toBe(0);
    const firstCompound = plan.routines[0].items[0];
    expect(firstCompound.target_reps_min).toBe(4);
    expect(firstCompound.target_reps_max).toBe(6);
  });

  test('genera plan concurrente 5 días para pérdida de grasa en casa con mancuernas', () => {
    const plan = buildRecommendedPlan(
      {
        goal: 'fat_loss',
        daysPerWeek: 5,
        level: 'beginner',
        equipment: 'dumbbells_home',
        includeCardio: true,
      },
      catalog
    );
    expect(plan.routines).toHaveLength(5);
    expect(plan.weeklyCardioMinutesTarget).toBe(150);
    for (const r of plan.routines) {
      expect(r.items.length).toBeGreaterThan(0);
      for (const item of r.items) {
        expect(validIds.has(item.exercise_id)).toBe(true);
      }
    }
  });

  test('genera plan con preset bands_kettlebells usando ejercicios válidos de bandas/kettlebells/peso corporal', () => {
    const plan = buildRecommendedPlan(
      {
        goal: 'general_health',
        daysPerWeek: 3,
        level: 'beginner',
        equipment: 'bands_kettlebells',
        includeCardio: true,
      },
      catalog
    );
    expect(plan.routines).toHaveLength(3);
    const allIds = plan.routines.flatMap((r) => r.items.map((i) => i.exercise_id));
    for (const id of allIds) {
      expect(validIds.has(id)).toBe(true);
    }
    // Verifica que no repite todos los ejercicios entre Día A, B y C
    expect(new Set(allIds).size).toBeGreaterThanOrEqual(8);
  });

  test('evita repetir ejercicios entre sesiones en full_gym (4 días) y no duplica dentro de una misma rutina', () => {
    const plan = buildRecommendedPlan(
      {
        goal: 'hypertrophy',
        daysPerWeek: 4,
        level: 'intermediate',
        equipment: 'full_gym',
        includeCardio: true,
      },
      catalog
    );
    const allIds: string[] = [];
    for (const r of plan.routines) {
      const sessionIds = r.items.map((i) => i.exercise_id);
      expect(new Set(sessionIds).size).toBe(sessionIds.length);
      allIds.push(...sessionIds);
    }
    // Con 114 ejercicios, los 4 días de Torso/Pierna + cardio tienen alta variedad sin repeticiones
    expect(new Set(allIds).size).toBe(allIds.length);
  });
});
