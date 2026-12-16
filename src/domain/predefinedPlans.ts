import type { AppLanguage, ProgressionRule } from './types';

export type PlanGoal = 'hypertrophy' | 'strength' | 'fat_loss' | 'general_health';

export interface PlanRoutineItemTemplate {
  exercise_id: string;
  target_sets: number;
  target_reps_min: number;
  target_reps_max: number;
  rest_seconds: number;
  progression_rule: ProgressionRule;
  weight_increment_kg: number;
  notes?: string | null;
}

export interface PlanRoutineTemplate {
  name: string;
  description?: string | null;
  estimated_minutes: number;
  scheduled_days: number[]; // 1=Lun..7=Dom
  items: PlanRoutineItemTemplate[];
}

export interface PredefinedPlan {
  id: string;
  name: string;
  tagline: string;
  goal: PlanGoal;
  level: 'beginner' | 'intermediate';
  daysPerWeek: number;
  includesCardio: boolean;
  weeklyCardioMinutesTarget: number;
  equipmentLabel: string;
  scienceNote: string;
  routines: PlanRoutineTemplate[];
}

export const PREDEFINED_PLANS: PredefinedPlan[] = [
  {
    id: 'full_body_3d',
    name: 'Full Body 3 días — Base Fuerza y Salud',
    tagline: 'Cuerpo completo en 3 sesiones semanales con opción aeróbica suave.',
    goal: 'general_health',
    level: 'beginner',
    daysPerWeek: 3,
    includesCardio: true,
    weeklyCardioMinutesTarget: 90,
    equipmentLabel: 'Gimnasio completo',
    scienceNote:
      'Cumple >=2 días/semana de fortalecimiento global (OMS 2020) y ubica el aeróbico moderado al final para evitar interferencia (Schumann 2022).',
    routines: [
      {
        name: 'Full Body A',
        estimated_minutes: 55,
        scheduled_days: [1],
        items: [
          { exercise_id: 'barbell_back_squat', target_sets: 3, target_reps_min: 6, target_reps_max: 10, rest_seconds: 150, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'barbell_bench_press', target_sets: 3, target_reps_min: 6, target_reps_max: 10, rest_seconds: 150, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'lat_pulldown', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'romanian_deadlift', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'front_plank', target_sets: 2, target_reps_min: 45, target_reps_max: 60, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
          { exercise_id: 'incline_treadmill_walk', target_sets: 1, target_reps_min: 1800, target_reps_max: 1800, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
        ],
      },
      {
        name: 'Full Body B',
        estimated_minutes: 55,
        scheduled_days: [3],
        items: [
          { exercise_id: 'leg_press', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 5 },
          { exercise_id: 'barbell_overhead_press', target_sets: 3, target_reps_min: 6, target_reps_max: 10, rest_seconds: 150, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'seated_cable_row', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'lying_leg_curl', target_sets: 3, target_reps_min: 10, target_reps_max: 15, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'stationary_bike_zone2', target_sets: 1, target_reps_min: 1800, target_reps_max: 1800, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
        ],
      },
      {
        name: 'Full Body C',
        estimated_minutes: 55,
        scheduled_days: [5],
        items: [
          { exercise_id: 'barbell_hip_thrust', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 5 },
          { exercise_id: 'incline_dumbbell_press', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'chest_supported_row', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'dumbbell_lateral_raise', target_sets: 3, target_reps_min: 12, target_reps_max: 15, rest_seconds: 60, progression_rule: 'double', weight_increment_kg: 1 },
          { exercise_id: 'incline_treadmill_walk', target_sets: 1, target_reps_min: 1800, target_reps_max: 1800, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
        ],
      },
    ],
  },
  {
    id: 'upper_lower_4d',
    name: 'Torso / Pierna 4 días — Hipertrofia Equilibrada',
    tagline: 'Frecuencia 2 por grupo muscular con volumen óptimo de hipertrofia.',
    goal: 'hypertrophy',
    level: 'intermediate',
    daysPerWeek: 4,
    includesCardio: false,
    weeklyCardioMinutesTarget: 0,
    equipmentLabel: 'Gimnasio completo',
    scienceNote:
      'Reparte 10–16 series semanales por grupo en 2 sesiones/semana para sostener alta calidad mecánica (Schoenfeld 2019).',
    routines: [
      {
        name: 'Torso A (Fuerza/Base)',
        estimated_minutes: 60,
        scheduled_days: [1],
        items: [
          { exercise_id: 'barbell_bench_press', target_sets: 4, target_reps_min: 6, target_reps_max: 10, rest_seconds: 150, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'barbell_bent_over_row', target_sets: 4, target_reps_min: 6, target_reps_max: 10, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'seated_dumbbell_shoulder_press', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'lat_pulldown', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'triceps_rope_pushdown', target_sets: 3, target_reps_min: 10, target_reps_max: 15, rest_seconds: 60, progression_rule: 'double', weight_increment_kg: 1.25 },
        ],
      },
      {
        name: 'Pierna A (Cuádriceps)',
        estimated_minutes: 60,
        scheduled_days: [2],
        items: [
          { exercise_id: 'barbell_back_squat', target_sets: 4, target_reps_min: 6, target_reps_max: 10, rest_seconds: 180, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'romanian_deadlift', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 150, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'leg_extension', target_sets: 3, target_reps_min: 10, target_reps_max: 15, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'standing_calf_raise', target_sets: 3, target_reps_min: 12, target_reps_max: 15, rest_seconds: 60, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'cable_crunch', target_sets: 3, target_reps_min: 10, target_reps_max: 15, rest_seconds: 60, progression_rule: 'double', weight_increment_kg: 2.5 },
        ],
      },
      {
        name: 'Torso B (Hipertrofia)',
        estimated_minutes: 55,
        scheduled_days: [4],
        items: [
          { exercise_id: 'incline_dumbbell_press', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'chest_supported_row', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'dumbbell_lateral_raise', target_sets: 4, target_reps_min: 12, target_reps_max: 15, rest_seconds: 60, progression_rule: 'double', weight_increment_kg: 1 },
          { exercise_id: 'face_pull', target_sets: 3, target_reps_min: 12, target_reps_max: 15, rest_seconds: 60, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'incline_dumbbell_curl', target_sets: 3, target_reps_min: 10, target_reps_max: 12, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 1 },
        ],
      },
      {
        name: 'Pierna B (Posterior)',
        estimated_minutes: 60,
        scheduled_days: [5],
        items: [
          { exercise_id: 'barbell_hip_thrust', target_sets: 4, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 5 },
          { exercise_id: 'bulgarian_split_squat', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'seated_leg_curl', target_sets: 3, target_reps_min: 10, target_reps_max: 15, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'seated_calf_raise', target_sets: 3, target_reps_min: 12, target_reps_max: 15, rest_seconds: 60, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'pallof_press', target_sets: 3, target_reps_min: 10, target_reps_max: 12, rest_seconds: 60, progression_rule: 'double', weight_increment_kg: 1.25 },
        ],
      },
    ],
  },
  {
    id: 'ppl_3d',
    name: 'Empuje / Tirón / Pierna 3 días (PPL)',
    tagline: 'División clásica por patrón de movimiento para 3 días/semana.',
    goal: 'hypertrophy',
    level: 'beginner',
    daysPerWeek: 3,
    includesCardio: false,
    weeklyCardioMinutesTarget: 0,
    equipmentLabel: 'Gimnasio completo',
    scienceNote:
      'Agrupa sinergistas por sesión (empuje, tirón, pierna) facilitando la recuperación local de 48–72 h entre estímulos.',
    routines: [
      {
        name: 'Día 1: Empuje',
        estimated_minutes: 55,
        scheduled_days: [1],
        items: [
          { exercise_id: 'barbell_bench_press', target_sets: 4, target_reps_min: 6, target_reps_max: 10, rest_seconds: 150, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'seated_dumbbell_shoulder_press', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'incline_dumbbell_press', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'dumbbell_lateral_raise', target_sets: 3, target_reps_min: 12, target_reps_max: 15, rest_seconds: 60, progression_rule: 'double', weight_increment_kg: 1 },
          { exercise_id: 'triceps_rope_pushdown', target_sets: 3, target_reps_min: 10, target_reps_max: 15, rest_seconds: 60, progression_rule: 'double', weight_increment_kg: 1.25 },
        ],
      },
      {
        name: 'Día 2: Tirón',
        estimated_minutes: 55,
        scheduled_days: [3],
        items: [
          { exercise_id: 'lat_pulldown', target_sets: 4, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'seated_cable_row', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'face_pull', target_sets: 3, target_reps_min: 12, target_reps_max: 15, rest_seconds: 60, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'barbell_bicep_curl', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 1.25 },
          { exercise_id: 'hammer_curl', target_sets: 2, target_reps_min: 10, target_reps_max: 12, rest_seconds: 60, progression_rule: 'double', weight_increment_kg: 1 },
        ],
      },
      {
        name: 'Día 3: Pierna y Core',
        estimated_minutes: 60,
        scheduled_days: [5],
        items: [
          { exercise_id: 'barbell_back_squat', target_sets: 4, target_reps_min: 6, target_reps_max: 10, rest_seconds: 180, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'romanian_deadlift', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 150, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'leg_press', target_sets: 3, target_reps_min: 10, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 5 },
          { exercise_id: 'standing_calf_raise', target_sets: 3, target_reps_min: 12, target_reps_max: 15, rest_seconds: 60, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'front_plank', target_sets: 3, target_reps_min: 45, target_reps_max: 60, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
        ],
      },
    ],
  },
  {
    id: 'hybrid_concurrent_5d',
    name: 'Híbrido Fuerza + Aeróbico 5 días (Concurrente)',
    tagline: '3 días de fuerza + 2 días dedicados de cardio en días alternos.',
    goal: 'fat_loss',
    level: 'beginner',
    daysPerWeek: 5,
    includesCardio: true,
    weeklyCardioMinutesTarget: 150,
    equipmentLabel: 'Gimnasio completo',
    scienceNote:
      'Alcanza 150 min/sem de actividad aeróbica OMS en días separados de la fuerza para minimizar la interferencia concurrente (Schumann 2022).',
    routines: [
      {
        name: 'Fuerza Full Body A',
        estimated_minutes: 50,
        scheduled_days: [1],
        items: [
          { exercise_id: 'goblet_squat', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'barbell_bench_press', target_sets: 3, target_reps_min: 6, target_reps_max: 10, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'lat_pulldown', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'incline_treadmill_walk', target_sets: 1, target_reps_min: 1800, target_reps_max: 1800, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
        ],
      },
      {
        name: 'Cardio Zona 2 (Bicicleta)',
        estimated_minutes: 45,
        scheduled_days: [2],
        items: [
          { exercise_id: 'stationary_bike_zone2', target_sets: 1, target_reps_min: 2400, target_reps_max: 2400, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
          { exercise_id: 'dead_bug', target_sets: 3, target_reps_min: 10, target_reps_max: 12, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
        ],
      },
      {
        name: 'Fuerza Full Body B',
        estimated_minutes: 50,
        scheduled_days: [3],
        items: [
          { exercise_id: 'romanian_deadlift', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'seated_dumbbell_shoulder_press', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'seated_cable_row', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'elliptical_trainer', target_sets: 1, target_reps_min: 1200, target_reps_max: 1200, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
        ],
      },
      {
        name: 'Cardio Mixto + Core',
        estimated_minutes: 45,
        scheduled_days: [4],
        items: [
          { exercise_id: 'rowing_ergometer', target_sets: 1, target_reps_min: 1200, target_reps_max: 1200, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
          { exercise_id: 'incline_treadmill_walk', target_sets: 1, target_reps_min: 1200, target_reps_max: 1200, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
          { exercise_id: 'side_plank', target_sets: 2, target_reps_min: 30, target_reps_max: 45, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
        ],
      },
      {
        name: 'Fuerza Full Body C',
        estimated_minutes: 50,
        scheduled_days: [6],
        items: [
          { exercise_id: 'barbell_hip_thrust', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 5 },
          { exercise_id: 'machine_chest_press', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'chest_supported_row', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'stationary_bike_zone2', target_sets: 1, target_reps_min: 1200, target_reps_max: 1200, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
        ],
      },
    ],
  },
  {
    id: 'home_dumbbells_3d',
    name: 'Casa — Mancuernas y Peso Corporal 3 días',
    tagline: 'Entrena en casa solo con mancuernas y tu peso corporal.',
    goal: 'general_health',
    level: 'beginner',
    daysPerWeek: 3,
    includesCardio: true,
    weeklyCardioMinutesTarget: 75,
    equipmentLabel: 'Mancuernas + peso corporal',
    scienceNote:
      'Cubre todos los grupos musculares principales con equipo mínimo y suma trote suave en Zona 2.',
    routines: [
      {
        name: 'Casa A (Fuerza Global)',
        estimated_minutes: 45,
        scheduled_days: [1],
        items: [
          { exercise_id: 'goblet_squat', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'push_up', target_sets: 3, target_reps_min: 8, target_reps_max: 15, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'one_arm_dumbbell_row', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'front_plank', target_sets: 2, target_reps_min: 40, target_reps_max: 60, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
          { exercise_id: 'easy_jogging', target_sets: 1, target_reps_min: 1500, target_reps_max: 1500, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
        ],
      },
      {
        name: 'Casa B (Hombros y Cadena Posterior)',
        estimated_minutes: 45,
        scheduled_days: [3],
        items: [
          { exercise_id: 'glute_bridge', target_sets: 3, target_reps_min: 12, target_reps_max: 15, rest_seconds: 60, progression_rule: 'double', weight_increment_kg: 2.5 },
          { exercise_id: 'seated_dumbbell_shoulder_press', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'dumbbell_lateral_raise', target_sets: 3, target_reps_min: 12, target_reps_max: 15, rest_seconds: 60, progression_rule: 'double', weight_increment_kg: 1 },
          { exercise_id: 'hammer_curl', target_sets: 3, target_reps_min: 10, target_reps_max: 12, rest_seconds: 60, progression_rule: 'double', weight_increment_kg: 1 },
          { exercise_id: 'easy_jogging', target_sets: 1, target_reps_min: 1500, target_reps_max: 1500, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
        ],
      },
      {
        name: 'Casa C (Unilateral y Core)',
        estimated_minutes: 45,
        scheduled_days: [5],
        items: [
          { exercise_id: 'bulgarian_split_squat', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'incline_dumbbell_press', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'one_arm_dumbbell_row', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'dead_bug', target_sets: 3, target_reps_min: 10, target_reps_max: 12, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
          { exercise_id: 'easy_jogging', target_sets: 1, target_reps_min: 1500, target_reps_max: 1500, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
        ],
      },
    ],
  },
  {
    id: 'home_bands_kb_3d',
    name: 'Casa — Bandas y Kettlebells 3 días',
    tagline: 'Entrenamiento completo y variado con bandas elásticas, kettlebell y peso corporal.',
    goal: 'general_health',
    level: 'beginner',
    daysPerWeek: 3,
    includesCardio: true,
    weeklyCardioMinutesTarget: 75,
    equipmentLabel: 'Bandas + Kettlebells',
    scienceNote:
      'Las bandas elásticas logran ganancias de fuerza equivalentes al equiparar esfuerzo (Lopes 2019) y la rotación de variantes favorece el desarrollo global (Kassiano 2022).',
    routines: [
      {
        name: 'Bandas/KB A (Sentadilla y Empuje)',
        estimated_minutes: 45,
        scheduled_days: [1],
        items: [
          { exercise_id: 'kettlebell_goblet_squat', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'band_chest_press', target_sets: 3, target_reps_min: 10, target_reps_max: 15, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 0 },
          { exercise_id: 'band_seated_row', target_sets: 3, target_reps_min: 10, target_reps_max: 15, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 0 },
          { exercise_id: 'band_pallof_press', target_sets: 2, target_reps_min: 10, target_reps_max: 12, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
          { exercise_id: 'brisk_outdoor_walk', target_sets: 1, target_reps_min: 1500, target_reps_max: 1500, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
        ],
      },
      {
        name: 'Bandas/KB B (Bisagra y Hombros)',
        estimated_minutes: 45,
        scheduled_days: [3],
        items: [
          { exercise_id: 'kettlebell_swing', target_sets: 3, target_reps_min: 12, target_reps_max: 15, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'kettlebell_overhead_press', target_sets: 3, target_reps_min: 8, target_reps_max: 12, rest_seconds: 120, progression_rule: 'double', weight_increment_kg: 2 },
          { exercise_id: 'band_lat_pulldown', target_sets: 3, target_reps_min: 10, target_reps_max: 15, rest_seconds: 90, progression_rule: 'double', weight_increment_kg: 0 },
          { exercise_id: 'band_pull_apart', target_sets: 3, target_reps_min: 12, target_reps_max: 15, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
          { exercise_id: 'jump_rope', target_sets: 1, target_reps_min: 900, target_reps_max: 900, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
        ],
      },
      {
        name: 'Bandas/KB C (Glúteos, Brazos y Core)',
        estimated_minutes: 45,
        scheduled_days: [5],
        items: [
          { exercise_id: 'band_glute_bridge', target_sets: 3, target_reps_min: 12, target_reps_max: 15, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
          { exercise_id: 'band_good_morning', target_sets: 3, target_reps_min: 10, target_reps_max: 15, rest_seconds: 90, progression_rule: 'none', weight_increment_kg: 0 },
          { exercise_id: 'band_bicep_curl', target_sets: 3, target_reps_min: 12, target_reps_max: 15, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
          { exercise_id: 'band_triceps_pushdown', target_sets: 3, target_reps_min: 12, target_reps_max: 15, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
          { exercise_id: 'brisk_outdoor_walk', target_sets: 1, target_reps_min: 1500, target_reps_max: 1500, rest_seconds: 60, progression_rule: 'none', weight_increment_kg: 0 },
        ],
      },
    ],
  },
];

const PLAN_EN_OVERRIDES: Record<
  string,
  {
    name: string;
    tagline: string;
    equipmentLabel: string;
    scienceNote: string;
    routineNames: string[];
  }
> = {
  full_body_3d: {
    name: 'Full Body 3 Days — Strength & Health Foundation',
    tagline: 'Full-body training across 3 weekly sessions with optional Zone 2 cardio.',
    equipmentLabel: 'Full gym',
    scienceNote:
      'Meets >=2 days/week of global muscle strengthening (WHO 2020) and places moderate cardio at the end to minimize interference (Schumann 2022).',
    routineNames: ['Full Body A', 'Full Body B', 'Full Body C'],
  },
  upper_lower_4d: {
    name: 'Upper / Lower 4 Days — Balanced Hypertrophy',
    tagline: '2x weekly frequency per muscle group with optimal hypertrophy volume.',
    equipmentLabel: 'Full gym',
    scienceNote:
      'Splits push/pull and lower-body patterns across 4 days for ~10–16 weekly working sets per muscle group (Schoenfeld 2021).',
    routineNames: [
      'Upper A (Strength/Base)',
      'Lower A (Quads)',
      'Upper B (Volume)',
      'Lower B (Posterior)',
    ],
  },
  ppl_3d: {
    name: 'Push / Pull / Legs 3 Days (PPL)',
    tagline: 'Classic movement-pattern split for 3 sessions per week.',
    equipmentLabel: 'Full gym',
    scienceNote:
      'Groups synergist muscles per session (push, pull, legs), allowing 48–72h local recovery between stimuli.',
    routineNames: ['Day 1: Push', 'Day 2: Pull', 'Day 3: Legs & Core'],
  },
  hybrid_concurrent_5d: {
    name: 'Hybrid Strength + Cardio 5 Days (Concurrent)',
    tagline: '3 strength days + 2 dedicated Zone 2 cardio days on alternating days.',
    equipmentLabel: 'Full gym',
    scienceNote:
      'Reaches 150 min/week of WHO aerobic activity on separate days from strength work to minimize concurrent interference (Schumann 2022).',
    routineNames: [
      'Strength Full Body A',
      'Zone 2 Cardio (Bike)',
      'Strength Full Body B',
      'Mixed Cardio + Core',
      'Strength Full Body C',
    ],
  },
  home_dumbbells_3d: {
    name: 'Home — Dumbbells & Bodyweight 3 Days',
    tagline: 'Train at home using only dumbbells and your bodyweight.',
    equipmentLabel: 'Dumbbells + bodyweight',
    scienceNote:
      'Covers all major muscle groups with minimal equipment and adds light Zone 2 jogging.',
    routineNames: [
      'Home A (Global Strength)',
      'Home B (Shoulders & Posterior Chain)',
      'Home C (Unilateral & Core)',
    ],
  },
  home_bands_kb_3d: {
    name: 'Home — Resistance Bands & Kettlebells 3 Days',
    tagline: 'Varied full-body training with resistance bands, kettlebells, and bodyweight.',
    equipmentLabel: 'Bands + Kettlebells',
    scienceNote:
      'Pairs variable band tension with kettlebell ballistics and low-impact outdoor cardio.',
    routineNames: [
      'Bands/KB A (Squat & Push)',
      'Bands/KB B (Hinge & Shoulders)',
      'Bands/KB C (Glutes, Arms & Core)',
    ],
  },
};

export function getPredefinedPlans(lang: AppLanguage = 'es'): PredefinedPlan[] {
  if (lang !== 'en') return PREDEFINED_PLANS;
  return PREDEFINED_PLANS.map((plan) => {
    const tr = PLAN_EN_OVERRIDES[plan.id];
    if (!tr) return plan;
    return {
      ...plan,
      name: tr.name,
      tagline: tr.tagline,
      equipmentLabel: tr.equipmentLabel,
      scienceNote: tr.scienceNote,
      routines: plan.routines.map((r, i) => ({
        ...r,
        name: tr.routineNames[i] ?? r.name,
      })),
    };
  });
}
