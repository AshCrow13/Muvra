import { generateId } from '@/domain/id';
import { getWebMuscles, getWebSeedExercises, getWebState, persistWebStore } from '../webStore';
import type {
  CreateCustomExerciseInput,
  ExerciseModel,
  ExerciseMuscleInfo,
} from './exerciseRepository';

export type { CreateCustomExerciseInput, ExerciseModel, ExerciseMuscleInfo };

function buildMuscleLookup() {
  const map = new Map<string, { name_es: string; svg_slug: string }>();
  for (const m of getWebMuscles()) {
    map.set(m.id, { name_es: m.name_es, svg_slug: m.svg_slug });
  }
  return map;
}

function hydrate(
  raw: ReturnType<typeof getWebSeedExercises>[number],
  muscleMap: Map<string, { name_es: string; svg_slug: string }>
): ExerciseModel {
  return {
    ...raw,
    muscles: raw.muscles.map((m) => {
      const info = muscleMap.get(m.muscle_id);
      return {
        muscle_id: m.muscle_id,
        muscle_name_es: info?.name_es ?? m.muscle_id,
        svg_slug: info?.svg_slug ?? m.muscle_id,
        role: m.role,
        activation_factor: m.activation_factor,
      };
    }),
  };
}

export function listMuscles() {
  return [...getWebMuscles()].sort((a, b) => a.name_es.localeCompare(b.name_es));
}

export function listExercises(includeArchived = false): ExerciseModel[] {
  const muscleMap = buildMuscleLookup();
  const all = [...getWebSeedExercises(), ...getWebState().customExercises];
  return all
    .filter((e) => includeArchived || !e.is_archived)
    .map((e) => hydrate(e, muscleMap))
    .sort((a, b) => a.name_es.localeCompare(b.name_es));
}

export function getExerciseById(id: string): ExerciseModel | null {
  const muscleMap = buildMuscleLookup();
  const all = [...getWebSeedExercises(), ...getWebState().customExercises];
  const found = all.find((e) => e.id === id);
  return found ? hydrate(found, muscleMap) : null;
}

function inferCustomForce(
  trackingType: CreateCustomExerciseInput['tracking_type'],
  movementPattern: CreateCustomExerciseInput['movement_pattern'],
  primaryMuscleId: string
): 'push' | 'pull' | 'static' {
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

  const state = getWebState();
  state.customExercises.push({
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
    instructions: ['Ejercicio personalizado creado por el usuario.'],
    common_mistakes: [],
    images: [],
    default_rest_seconds: input.default_rest_seconds ?? 90,
    default_weight_increment_kg: inc,
    fatigue_multiplier: 1.0,
    is_custom: true,
    is_archived: false,
    muscles: [
      {
        muscle_id: input.primary_muscle_id,
        role: 'primary',
        activation_factor: 1.0,
      },
    ],
  });
  persistWebStore();
  return id;
}
