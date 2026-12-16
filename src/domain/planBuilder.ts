import type { PlanGoal, PlanRoutineItemTemplate, PlanRoutineTemplate } from './predefinedPlans';
import type { AppLanguage, MovementPattern, ProgressionRule, TrackingType } from './types';

export type PlanEquipmentPreset =
  | 'full_gym'
  | 'dumbbells_home'
  | 'bands_kettlebells'
  | 'bodyweight';

export interface PlanBuilderInput {
  goal: PlanGoal;
  daysPerWeek: 2 | 3 | 4 | 5;
  level: 'beginner' | 'intermediate';
  equipment: PlanEquipmentPreset;
  includeCardio: boolean;
}

export interface PlanExerciseLite {
  id: string;
  name_es: string;
  equipment: string | null;
  category: string;
  mechanic: string | null;
  tracking_type: TrackingType;
  movement_pattern: MovementPattern;
  default_rest_seconds: number;
  default_weight_increment_kg: number;
}

export interface RecommendedPlan {
  name: string;
  summary: string;
  scienceNote: string;
  weeklyCardioMinutesTarget: number;
  routines: PlanRoutineTemplate[];
}

const EQUIPMENT_ALLOWED: Record<PlanEquipmentPreset, Set<string>> = {
  full_gym: new Set([
    'barbell',
    'dumbbell',
    'machine',
    'cable',
    'body only',
    'e-z curl bar',
    'kettlebells',
    'bands',
    'other',
  ]),
  dumbbells_home: new Set(['dumbbell', 'body only']),
  bands_kettlebells: new Set(['bands', 'kettlebells', 'body only']),
  bodyweight: new Set(['body only']),
};

const PATTERN_PREFERENCES: Record<MovementPattern, string[]> = {
  squat: [
    'barbell_back_squat',
    'leg_press',
    'front_squat',
    'hack_squat_machine',
    'goblet_squat',
    'kettlebell_goblet_squat',
    'bulgarian_split_squat',
    'reverse_dumbbell_lunge',
    'walking_lunges',
    'dumbbell_step_up',
    'wall_sit',
  ],
  hinge: [
    'romanian_deadlift',
    'barbell_hip_thrust',
    'sumo_deadlift',
    'barbell_deadlift',
    'dumbbell_romanian_deadlift',
    'kettlebell_swing',
    'single_leg_romanian_deadlift',
    'band_good_morning',
    'band_glute_bridge',
    'single_leg_hip_thrust',
    'glute_bridge',
    'back_extension',
  ],
  push_horizontal: [
    'barbell_bench_press',
    'incline_dumbbell_press',
    'machine_chest_press',
    'decline_barbell_bench_press',
    'close_grip_bench_press',
    'parallel_bar_dip',
    'assisted_dip',
    'band_chest_press',
    'push_up',
    'incline_push_up',
  ],
  push_vertical: [
    'barbell_overhead_press',
    'seated_dumbbell_shoulder_press',
    'arnold_press',
    'kettlebell_overhead_press',
    'band_overhead_press',
  ],
  pull_vertical: [
    'lat_pulldown',
    'neutral_grip_lat_pulldown',
    'pull_up',
    'chin_up',
    'assisted_pull_up',
    'band_lat_pulldown',
  ],
  pull_horizontal: [
    'seated_cable_row',
    'chest_supported_row',
    'barbell_bent_over_row',
    't_bar_row',
    'one_arm_dumbbell_row',
    'kettlebell_one_arm_row',
    'band_seated_row',
    'inverted_row',
    'face_pull',
  ],
  isolation_upper: [
    'dumbbell_lateral_raise',
    'cable_lateral_raise',
    'band_pull_apart',
    'pec_deck_fly',
    'triceps_rope_pushdown',
    'overhead_dumbbell_triceps_extension',
    'band_triceps_pushdown',
    'barbell_bicep_curl',
    'incline_dumbbell_curl',
    'ez_bar_bicep_curl',
    'hammer_curl',
    'band_bicep_curl',
    'bent_over_rear_delt_fly',
  ],
  isolation_lower: [
    'leg_extension',
    'lying_leg_curl',
    'seated_leg_curl',
    'cable_glute_kickback',
    'banded_clamshell',
    'copenhagen_adductor_plank',
    'side_lying_hip_abduction',
    'standing_calf_raise',
    'seated_calf_raise',
    'single_leg_calf_raise',
  ],
  core: [
    'front_plank',
    'dead_bug',
    'pallof_press',
    'band_pallof_press',
    'side_plank',
    'bird_dog',
    'superman_hold',
    'cable_crunch',
    'farmers_walk',
    'hanging_leg_raise',
    'bicycle_crunch',
  ],
  cardio: [
    'stationary_bike_zone2',
    'incline_treadmill_walk',
    'rowing_ergometer',
    'elliptical_trainer',
    'stair_climber',
    'jump_rope',
    'brisk_outdoor_walk',
    'easy_jogging',
  ],
};

function getGoalPrescription(goal: PlanGoal, isCompound: boolean) {
  switch (goal) {
    case 'strength':
      return {
        sets: isCompound ? 4 : 3,
        minReps: isCompound ? 4 : 8,
        maxReps: isCompound ? 6 : 12,
        rest: isCompound ? 150 : 90,
        rule: (isCompound ? 'linear' : 'double') as ProgressionRule,
      };
    case 'hypertrophy':
      return {
        sets: isCompound ? 4 : 3,
        minReps: isCompound ? 6 : 10,
        maxReps: isCompound ? 10 : 15,
        rest: isCompound ? 120 : 75,
        rule: 'double' as ProgressionRule,
      };
    case 'fat_loss':
      return {
        sets: 3,
        minReps: isCompound ? 6 : 10,
        maxReps: isCompound ? 10 : 12,
        rest: isCompound ? 90 : 60,
        rule: 'double' as ProgressionRule,
      };
    case 'general_health':
      return {
        sets: isCompound ? 3 : 2,
        minReps: isCompound ? 8 : 12,
        maxReps: isCompound ? 12 : 15,
        rest: isCompound ? 90 : 60,
        rule: 'double' as ProgressionRule,
      };
  }
}

function getCardioWeeklyMinutes(goal: PlanGoal): number {
  switch (goal) {
    case 'fat_loss':
      return 150;
    case 'general_health':
      return 150;
    case 'hypertrophy':
      return 75;
    case 'strength':
      return 60;
  }
}

function pickVariant(
  pool: PlanExerciseLite[],
  pattern: MovementPattern,
  usedAcrossPlan: Set<string>,
  usedInSession: Set<string>
): PlanExerciseLite | null {
  const preferredIds = PATTERN_PREFERENCES[pattern];
  const byId = new Map(pool.map((e) => [e.id, e]));

  // 1. Preferido no usado en el plan ni en esta sesión
  for (const id of preferredIds) {
    const ex = byId.get(id);
    if (ex && !usedAcrossPlan.has(ex.id) && !usedInSession.has(ex.id)) {
      usedAcrossPlan.add(ex.id);
      usedInSession.add(ex.id);
      return ex;
    }
  }

  // 2. Cualquier ejercicio del patrón no usado aún en el plan ni en esta sesión
  const unusedAny = pool.find(
    (e) =>
      e.movement_pattern === pattern &&
      !usedAcrossPlan.has(e.id) &&
      !usedInSession.has(e.id)
  );
  if (unusedAny) {
    usedAcrossPlan.add(unusedAny.id);
    usedInSession.add(unusedAny.id);
    return unusedAny;
  }

  // 3. Fallback si el equipamiento tiene pocos ejercicios: permitir reutilizar entre días, pero nunca en la misma sesión
  for (const id of preferredIds) {
    const ex = byId.get(id);
    if (ex && !usedInSession.has(ex.id)) {
      usedInSession.add(ex.id);
      return ex;
    }
  }

  const fallbackAny = pool.find(
    (e) => e.movement_pattern === pattern && !usedInSession.has(e.id)
  );
  if (fallbackAny) {
    usedInSession.add(fallbackAny.id);
    return fallbackAny;
  }

  return null;
}

function pickSessionExercises(
  pool: PlanExerciseLite[],
  patterns: MovementPattern[],
  usedAcrossPlan: Set<string>
): PlanExerciseLite[] {
  const usedInSession = new Set<string>();
  const picks: PlanExerciseLite[] = [];
  for (const pat of patterns) {
    const ex = pickVariant(pool, pat, usedAcrossPlan, usedInSession);
    if (ex) picks.push(ex);
  }
  return picks;
}

function toRoutineItem(
  ex: PlanExerciseLite,
  goal: PlanGoal,
  cardioSeconds = 1500
): PlanRoutineItemTemplate {
  if (ex.tracking_type === 'duration') {
    const dur = ex.category === 'cardio' ? cardioSeconds : 45;
    return {
      exercise_id: ex.id,
      target_sets: ex.category === 'cardio' ? 1 : 2,
      target_reps_min: dur,
      target_reps_max: dur,
      rest_seconds: 60,
      progression_rule: 'none',
      weight_increment_kg: 0,
    };
  }
  const p = getGoalPrescription(goal, ex.mechanic === 'compound');
  return {
    exercise_id: ex.id,
    target_sets: p.sets,
    target_reps_min: p.minReps,
    target_reps_max: p.maxReps,
    rest_seconds: p.rest,
    progression_rule: p.rule,
    weight_increment_kg: ex.default_weight_increment_kg,
  };
}

/**
 * Genera un plan de entrenamiento personalizado según objetivo, días/semana, equipo y preferencia aeróbica,
 * rotando variantes biomecánicas distintas entre sesiones (Kassiano 2022).
 */
export function buildRecommendedPlan(
  input: PlanBuilderInput,
  catalog: PlanExerciseLite[],
  lang: AppLanguage = 'es'
): RecommendedPlan {
  const allowedEq = EQUIPMENT_ALLOWED[input.equipment];
  const available = catalog.filter(
    (e) => e.equipment === null || allowedEq.has(e.equipment)
  );

  const cardioPool = available.filter((e) => e.category === 'cardio');
  const strengthPool = available.filter(
    (e) => e.category !== 'cardio' && e.category !== 'stretching'
  );

  const usedStrength = new Set<string>();
  const usedCardio = new Set<string>();

  const nextCardio = (): PlanExerciseLite | null => {
    if (cardioPool.length === 0) return null;
    const sessionSet = new Set<string>();
    return pickVariant(cardioPool, 'cardio', usedCardio, sessionSet);
  };

  const weeklyCardioMinutesTarget = input.includeCardio
    ? getCardioWeeklyMinutes(input.goal)
    : 0;

  const goalLabel: Record<PlanGoal, string> = {
    hypertrophy: 'Hipertrofia',
    strength: 'Fuerza',
    fat_loss: 'Pérdida de grasa',
    general_health: 'Salud y resistencia',
  };

  const routines: PlanRoutineTemplate[] = [];

  if (input.daysPerWeek <= 3) {
    const days = input.daysPerWeek === 2 ? [1, 4] : [1, 3, 5];
    const perSessionCardioSec =
      input.includeCardio && cardioPool.length > 0
        ? Math.round((weeklyCardioMinutesTarget / days.length) * 60)
        : 0;

    days.forEach((day, idx) => {
      const patternPlan: MovementPattern[] =
        idx % 2 === 0
          ? ['squat', 'push_horizontal', 'pull_vertical', 'core']
          : ['hinge', 'push_vertical', 'pull_horizontal', 'isolation_upper'];
      const picks = pickSessionExercises(strengthPool, patternPlan, usedStrength);
      const items = picks.map((x) => toRoutineItem(x, input.goal));
      if (input.includeCardio && perSessionCardioSec > 0) {
        const cEx = nextCardio();
        if (cEx) items.push(toRoutineItem(cEx, input.goal, perSessionCardioSec));
      }
      routines.push({
        name: `Full Body ${String.fromCharCode(65 + idx)}`,
        estimated_minutes: input.includeCardio ? 55 : 45,
        scheduled_days: [day],
        items,
      });
    });
  } else if (input.daysPerWeek === 4) {
    const upperA = pickSessionExercises(
      strengthPool,
      ['push_horizontal', 'pull_horizontal', 'push_vertical', 'isolation_upper'],
      usedStrength
    );
    const lowerA = pickSessionExercises(
      strengthPool,
      ['squat', 'hinge', 'isolation_lower', 'core'],
      usedStrength
    );
    const upperB = pickSessionExercises(
      strengthPool,
      ['push_vertical', 'pull_vertical', 'push_horizontal', 'isolation_upper'],
      usedStrength
    );
    const lowerB = pickSessionExercises(
      strengthPool,
      ['hinge', 'squat', 'isolation_lower', 'core'],
      usedStrength
    );

    const upperCardioSec =
      input.includeCardio && cardioPool.length > 0
        ? Math.round((weeklyCardioMinutesTarget / 2) * 60)
        : 0;

    const uAItems = upperA.map((x) => toRoutineItem(x, input.goal));
    const uBItems = upperB.map((x) => toRoutineItem(x, input.goal));
    if (input.includeCardio && upperCardioSec > 0) {
      // Colocar cardio en días de Torso para evitar fatiga extra en Pierna (Schumann 2022)
      const c1 = nextCardio();
      const c2 = nextCardio();
      if (c1) uAItems.push(toRoutineItem(c1, input.goal, upperCardioSec));
      if (c2) uBItems.push(toRoutineItem(c2, input.goal, upperCardioSec));
    }

    routines.push(
      {
        name: 'Torso A',
        estimated_minutes: input.includeCardio ? 60 : 50,
        scheduled_days: [1],
        items: uAItems,
      },
      {
        name: 'Pierna A',
        estimated_minutes: 55,
        scheduled_days: [2],
        items: lowerA.map((x) => toRoutineItem(x, input.goal)),
      },
      {
        name: 'Torso B',
        estimated_minutes: input.includeCardio ? 60 : 50,
        scheduled_days: [4],
        items: uBItems,
      },
      {
        name: 'Pierna B',
        estimated_minutes: 55,
        scheduled_days: [5],
        items: lowerB.map((x) => toRoutineItem(x, input.goal)),
      }
    );
  } else {
    // 5 días: si incluye cardio -> 3 días Full Body (Lun, Mié, Sáb) + 2 días Aeróbico dedicado (Mar, Jue)
    if (input.includeCardio && cardioPool.length > 0) {
      const cardioPerDaySec = Math.round((weeklyCardioMinutesTarget / 2) * 60);
      [1, 3, 6].forEach((day, idx) => {
        const patternPlan: MovementPattern[] =
          idx % 2 === 0
            ? ['squat', 'push_horizontal', 'pull_vertical', 'core']
            : ['hinge', 'push_vertical', 'pull_horizontal', 'isolation_upper'];
        const picks = pickSessionExercises(strengthPool, patternPlan, usedStrength);
        routines.push({
          name: `Fuerza Full Body ${String.fromCharCode(65 + idx)}`,
          estimated_minutes: 50,
          scheduled_days: [day],
          items: picks.map((x) => toRoutineItem(x, input.goal)),
        });
      });

      [2, 4].forEach((day, idx) => {
        const cEx = nextCardio();
        const items: PlanRoutineItemTemplate[] = [];
        if (cEx) items.push(toRoutineItem(cEx, input.goal, cardioPerDaySec));
        const corePicks = pickSessionExercises(strengthPool, ['core'], usedStrength);
        if (corePicks[0]) items.push(toRoutineItem(corePicks[0], input.goal));
        routines.push({
          name: `Aeróbico Zona 2 ${idx === 0 ? 'A' : 'B'}`,
          estimated_minutes: Math.max(25, Math.round(cardioPerDaySec / 60) + 10),
          scheduled_days: [day],
          items,
        });
      });
    } else {
      // 5 días solo fuerza: Torso/Pierna/Torso/Pierna/Full Body complemento
      const dayConfigs: [string, number, MovementPattern[]][] = [
        ['Torso A', 1, ['push_horizontal', 'pull_horizontal', 'push_vertical', 'isolation_upper']],
        ['Pierna A', 2, ['squat', 'hinge', 'isolation_lower', 'core']],
        ['Torso B', 3, ['push_vertical', 'pull_vertical', 'push_horizontal', 'isolation_upper']],
        ['Pierna B', 5, ['hinge', 'squat', 'isolation_lower', 'core']],
        ['Full Body Complemento', 6, ['pull_horizontal', 'push_horizontal', 'isolation_upper', 'core']],
      ];
      for (const [rName, day, patterns] of dayConfigs) {
        const picks = pickSessionExercises(strengthPool, patterns, usedStrength);
        routines.push({
          name: rName,
          estimated_minutes: 50,
          scheduled_days: [day],
          items: picks.map((x) => toRoutineItem(x, input.goal)),
        });
      }
    }
  }

  const isEn = lang === 'en';
  const goalLabelEn: Record<PlanGoal, string> = {
    hypertrophy: 'Hypertrophy',
    strength: 'Strength',
    fat_loss: 'Recomp / Expenditure',
    general_health: 'General Health',
  };

  return {
    name: isEn
      ? `${goalLabelEn[input.goal]} Plan (${input.daysPerWeek} days)`
      : `Plan ${goalLabel[input.goal]} (${input.daysPerWeek} días)`,
    summary: isEn
      ? `${routines.length} sessions/wk • ${input.includeCardio ? `~${weeklyCardioMinutesTarget} min aerobic/wk` : 'Strength only'}`
      : `${routines.length} sesiones/sem • ${input.includeCardio ? `~${weeklyCardioMinutesTarget} min aeróbico/sem` : 'Solo fuerza'}`,
    scienceNote: isEn
      ? input.includeCardio
        ? 'Rotated variations across days (Kassiano 2022) + Zone 2 aerobic work (RPE 4–6) separated from heavy leg sessions (Schumann 2022; WHO 2020).'
        : 'Complementary variations across sessions (Kassiano 2022) with loads and rest matched to your goal (Schoenfeld 2021).'
      : input.includeCardio
        ? 'Variantes rotadas entre días (Kassiano 2022) + aeróbico en Zona 2 (RPE 4–6) separado de pierna pesada (Schumann 2022; OMS 2020).'
        : 'Variantes complementarias entre sesiones (Kassiano 2022) con cargas y descansos ajustados al objetivo (Schoenfeld 2021).',
    weeklyCardioMinutesTarget,
    routines,
  };
}
