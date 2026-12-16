// Archivo autogenerado por scripts/curate-exercises.mjs — NO editar manualmente
import type { ImageSourcePropType } from 'react-native';

export type MovementPattern =
  | 'push_horizontal'
  | 'push_vertical'
  | 'pull_horizontal'
  | 'pull_vertical'
  | 'hinge'
  | 'squat'
  | 'isolation_upper'
  | 'isolation_lower'
  | 'core'
  | 'cardio';

export const EXERCISE_IMAGES: Record<string, ImageSourcePropType[]> = {

};

export const PATTERN_FALLBACK_IMAGES: Partial<Record<MovementPattern, ImageSourcePropType[]>> = {
  push_horizontal: [
    require('../../assets/exercises/_fallbacks/push_horizontal/0.webp'),
    require('../../assets/exercises/_fallbacks/push_horizontal/1.webp'),
  ],
  push_vertical: [
    require('../../assets/exercises/_fallbacks/push_vertical/0.webp'),
    require('../../assets/exercises/_fallbacks/push_vertical/1.webp'),
  ],
  pull_horizontal: [
    require('../../assets/exercises/_fallbacks/pull_horizontal/0.webp'),
    require('../../assets/exercises/_fallbacks/pull_horizontal/1.webp'),
  ],
  pull_vertical: [
    require('../../assets/exercises/_fallbacks/pull_vertical/0.webp'),
    require('../../assets/exercises/_fallbacks/pull_vertical/1.webp'),
  ],
  hinge: [
    require('../../assets/exercises/_fallbacks/hinge/0.webp'),
    require('../../assets/exercises/_fallbacks/hinge/1.webp'),
  ],
  squat: [
    require('../../assets/exercises/_fallbacks/squat/0.webp'),
    require('../../assets/exercises/_fallbacks/squat/1.webp'),
  ],
  isolation_upper: [
    require('../../assets/exercises/_fallbacks/isolation_upper/0.webp'),
    require('../../assets/exercises/_fallbacks/isolation_upper/1.webp'),
  ],
  isolation_lower: [
    require('../../assets/exercises/_fallbacks/isolation_lower/0.webp'),
    require('../../assets/exercises/_fallbacks/isolation_lower/1.webp'),
  ],
  core: [
    require('../../assets/exercises/_fallbacks/core/0.webp'),
    require('../../assets/exercises/_fallbacks/core/1.webp'),
  ],
  cardio: [
    require('../../assets/exercises/_fallbacks/cardio/0.webp'),
    require('../../assets/exercises/_fallbacks/cardio/1.webp'),
  ],
};

export function getExerciseImages(
  id: string,
  pattern: MovementPattern
): ImageSourcePropType[] {
  return EXERCISE_IMAGES[id] ?? PATTERN_FALLBACK_IMAGES[pattern] ?? [];
}
