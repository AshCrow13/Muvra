import { asc, eq } from 'drizzle-orm';
import { generateId } from '@/domain/id';
import type {
  ExerciseForce,
  ExerciseLevel,
  ExerciseMechanic,
  LoadInputMode,
  MovementPattern,
  MuscleRole,
  TrackingType,
} from '@/domain/types';
import { db, sqlite } from '../client';
import { exerciseMuscles, exercises, muscles } from '../schema';

export interface ExerciseMuscleInfo {
  muscle_id: string;
  muscle_name_es: string;
  svg_slug: string;
  role: MuscleRole;
  activation_factor: number;
}

export interface ExerciseModel {
  id: string;
  name: string;
  name_es: string;
  force: ExerciseForce | null;
  level: ExerciseLevel;
  mechanic: ExerciseMechanic | null;
  equipment: string | null;
  category: string;
  tracking_type: TrackingType;
  movement_pattern: MovementPattern;
  load_input_mode: LoadInputMode;
  instructions: string[];
  common_mistakes: string[];
  images: string[];
  default_rest_seconds: number;
  default_weight_increment_kg: number;
  fatigue_multiplier: number;
  is_custom: boolean;
  is_archived: boolean;
  muscles: ExerciseMuscleInfo[];
}

function safeJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function listMuscles() {
  return db.select().from(muscles).orderBy(asc(muscles.name_es)).all();
}

export function listExercises(includeArchived = false): ExerciseModel[] {
  const rows = includeArchived
    ? db.select().from(exercises).orderBy(asc(exercises.name_es)).all()
    : db
        .select()
        .from(exercises)
        .where(eq(exercises.is_archived, 0))
        .orderBy(asc(exercises.name_es))
        .all();

  const muscleLinks = db
    .select({
      exercise_id: exerciseMuscles.exercise_id,
      muscle_id: exerciseMuscles.muscle_id,
      role: exerciseMuscles.role,
      activation_factor: exerciseMuscles.activation_factor,
      muscle_name_es: muscles.name_es,
      svg_slug: muscles.svg_slug,
    })
    .from(exerciseMuscles)
    .innerJoin(muscles, eq(exerciseMuscles.muscle_id, muscles.id))
    .all();

  const byExercise = new Map<string, ExerciseMuscleInfo[]>();
  for (const link of muscleLinks) {
    const arr = byExercise.get(link.exercise_id) ?? [];
    arr.push({
      muscle_id: link.muscle_id,
      muscle_name_es: link.muscle_name_es,
      svg_slug: link.svg_slug,
      role: link.role === 'primary' ? 'primary' : 'secondary',
      activation_factor: link.activation_factor,
    });
    byExercise.set(link.exercise_id, arr);
  }

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    name_es: r.name_es,
    force: (r.force as ExerciseForce | null) ?? null,
    level: (r.level as ExerciseLevel) ?? 'beginner',
    mechanic: (r.mechanic as ExerciseMechanic | null) ?? null,
    equipment: r.equipment ?? null,
    category: r.category,
    tracking_type: r.tracking_type as TrackingType,
    movement_pattern: r.movement_pattern as MovementPattern,
    load_input_mode: r.load_input_mode as LoadInputMode,
    instructions: safeJsonArray(r.instructions),
    common_mistakes: safeJsonArray(r.common_mistakes),
    images: safeJsonArray(r.images),
    default_rest_seconds: r.default_rest_seconds,
    default_weight_increment_kg: r.default_weight_increment_kg,
    fatigue_multiplier: r.fatigue_multiplier,
    is_custom: r.is_custom === 1,
    is_archived: r.is_archived === 1,
    muscles: byExercise.get(r.id) ?? [],
  }));
}

export function getExerciseById(id: string): ExerciseModel | null {
  const row = db.select().from(exercises).where(eq(exercises.id, id)).get();
  if (!row) return null;

  const muscleLinks = db
    .select({
      muscle_id: exerciseMuscles.muscle_id,
      role: exerciseMuscles.role,
      activation_factor: exerciseMuscles.activation_factor,
      muscle_name_es: muscles.name_es,
      svg_slug: muscles.svg_slug,
    })
    .from(exerciseMuscles)
    .innerJoin(muscles, eq(exerciseMuscles.muscle_id, muscles.id))
    .where(eq(exerciseMuscles.exercise_id, id))
    .all();

  return {
    id: row.id,
    name: row.name,
    name_es: row.name_es,
    force: (row.force as ExerciseForce | null) ?? null,
    level: (row.level as ExerciseLevel) ?? 'beginner',
    mechanic: (row.mechanic as ExerciseMechanic | null) ?? null,
    equipment: row.equipment ?? null,
    category: row.category,
    tracking_type: row.tracking_type as TrackingType,
    movement_pattern: row.movement_pattern as MovementPattern,
    load_input_mode: row.load_input_mode as LoadInputMode,
    instructions: safeJsonArray(row.instructions),
    common_mistakes: safeJsonArray(row.common_mistakes),
    images: safeJsonArray(row.images),
    default_rest_seconds: row.default_rest_seconds,
    default_weight_increment_kg: row.default_weight_increment_kg,
    fatigue_multiplier: row.fatigue_multiplier,
    is_custom: row.is_custom === 1,
    is_archived: row.is_archived === 1,
    muscles: muscleLinks.map((link) => ({
      muscle_id: link.muscle_id,
      muscle_name_es: link.muscle_name_es,
      svg_slug: link.svg_slug,
      role: link.role === 'primary' ? 'primary' : 'secondary',
      activation_factor: link.activation_factor,
    })),
  };
}

export interface CreateCustomExerciseInput {
  name_es: string;
  primary_muscle_id: string;
  equipment: string;
  tracking_type: TrackingType;
  load_input_mode: LoadInputMode;
  movement_pattern: MovementPattern;
  default_rest_seconds?: number;
  default_weight_increment_kg?: number;
}

function inferCustomForce(
  trackingType: TrackingType,
  movementPattern: MovementPattern,
  primaryMuscleId: string
): ExerciseForce {
  if (trackingType === 'duration') return 'static';
  if (
    movementPattern === 'pull_horizontal' ||
    movementPattern === 'pull_vertical' ||
    movementPattern === 'hinge' ||
    ['lats', 'middle back', 'biceps', 'hamstrings', 'traps', 'forearms'].includes(
      primaryMuscleId
    )
  ) {
    return 'pull';
  }
  return 'push';
}

export function createCustomExercise(input: CreateCustomExerciseInput): string {
  const id = `custom_${generateId()}`;
  const inc =
    input.tracking_type === 'duration' || input.equipment === 'bands'
      ? 0
      : (input.default_weight_increment_kg ?? 2.5);
  const force = inferCustomForce(
    input.tracking_type,
    input.movement_pattern,
    input.primary_muscle_id
  );

  sqlite.withTransactionSync(() => {
    db.insert(exercises)
      .values({
        id,
        name: input.name_es.trim(),
        name_es: input.name_es.trim(),
        force,
        level: 'beginner',
        mechanic: 'compound',
        equipment: input.equipment,
        category: 'strength',
        tracking_type: input.tracking_type,
        movement_pattern: input.movement_pattern,
        load_input_mode: input.load_input_mode,
        instructions: JSON.stringify([
          'Ejercicio personalizado creado por el usuario.',
        ]),
        common_mistakes: JSON.stringify([]),
        images: JSON.stringify([]),
        default_rest_seconds: input.default_rest_seconds ?? 90,
        default_weight_increment_kg: inc,
        fatigue_multiplier: 1.0,
        is_custom: 1,
        is_archived: 0,
      })
      .run();

    db.insert(exerciseMuscles)
      .values({
        exercise_id: id,
        muscle_id: input.primary_muscle_id,
        role: 'primary',
        activation_factor: 1.0,
      })
      .run();
  });

  return id;
}
