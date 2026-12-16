import { eq } from 'drizzle-orm';
import exercisesSeed from '@/data/exercises.seed.json';
import musclesSeed from '@/data/muscles.seed.json';
import { db, sqlite } from './client';
import { exerciseMuscles, exercises, muscles, userSettings } from './schema';

export const CURRENT_CATALOG_VERSION = 4;

interface SeedMuscle {
  id: string;
  name_es: string;
  svg_slug: string;
  base_recovery_hours: number;
}

interface SeedExerciseMuscle {
  muscle_id: string;
  role: 'primary' | 'secondary';
  activation_factor: number;
}

interface SeedExercise {
  id: string;
  name: string;
  name_es: string;
  force: string | null;
  level: string;
  mechanic: string | null;
  equipment: string | null;
  category: string;
  tracking_type: string;
  movement_pattern: string;
  load_input_mode: string;
  default_rest_seconds: number;
  default_weight_increment_kg: number;
  fatigue_multiplier: number;
  instructions: string[];
  common_mistakes: string[];
  images: string[];
  muscles: SeedExerciseMuscle[];
}

/**
 * Inicializa user_settings y actualiza de forma idempotente el catálogo base (is_custom = 0)
 * cuando catalog_seed_version < CURRENT_CATALOG_VERSION, preservando ejercicios del usuario.
 */
export function seedDatabaseIfNeeded(): void {
  const existingSettings = db
    .select()
    .from(userSettings)
    .where(eq(userSettings.id, 1))
    .get();

  const currentVersion = existingSettings?.catalog_seed_version ?? 0;

  if (existingSettings && currentVersion >= CURRENT_CATALOG_VERSION) {
    return;
  }

  sqlite.withTransactionSync(() => {
    if (!existingSettings) {
      db.insert(userSettings)
        .values({
          id: 1,
          weight_unit: 'kg',
          language: 'es',
          default_rest_seconds: 90,
          recovery_factor: 1.0,
          current_bodyweight_kg: null,
          body_map_gender: 'male',
          available_equipment: '[]',
          rest_sound_enabled: 1,
          rest_vibration_enabled: 1,
          catalog_seed_version: 0,
        })
        .onConflictDoNothing()
        .run();
    }

    for (const m of musclesSeed as SeedMuscle[]) {
      db.insert(muscles)
        .values({
          id: m.id,
          name_es: m.name_es,
          svg_slug: m.svg_slug,
          base_recovery_hours: m.base_recovery_hours,
        })
        .onConflictDoUpdate({
          target: muscles.id,
          set: {
            name_es: m.name_es,
            svg_slug: m.svg_slug,
            base_recovery_hours: m.base_recovery_hours,
          },
        })
        .run();
    }

    for (const ex of exercisesSeed as SeedExercise[]) {
      const existing = db
        .select({ is_custom: exercises.is_custom })
        .from(exercises)
        .where(eq(exercises.id, ex.id))
        .get();

      if (existing && existing.is_custom === 1) {
        continue;
      }

      db.insert(exercises)
        .values({
          id: ex.id,
          name: ex.name,
          name_es: ex.name_es,
          force: ex.force,
          level: ex.level,
          mechanic: ex.mechanic,
          equipment: ex.equipment,
          category: ex.category,
          tracking_type: ex.tracking_type,
          movement_pattern: ex.movement_pattern,
          load_input_mode: ex.load_input_mode,
          instructions: JSON.stringify(ex.instructions),
          common_mistakes: JSON.stringify(ex.common_mistakes),
          images: JSON.stringify(ex.images),
          default_rest_seconds: ex.default_rest_seconds,
          default_weight_increment_kg: ex.default_weight_increment_kg,
          fatigue_multiplier: ex.fatigue_multiplier,
          is_custom: 0,
          is_archived: 0,
        })
        .onConflictDoUpdate({
          target: exercises.id,
          set: {
            name: ex.name,
            name_es: ex.name_es,
            force: ex.force,
            level: ex.level,
            mechanic: ex.mechanic,
            equipment: ex.equipment,
            category: ex.category,
            tracking_type: ex.tracking_type,
            movement_pattern: ex.movement_pattern,
            load_input_mode: ex.load_input_mode,
            instructions: JSON.stringify(ex.instructions),
            common_mistakes: JSON.stringify(ex.common_mistakes),
            images: JSON.stringify(ex.images),
            default_rest_seconds: ex.default_rest_seconds,
            default_weight_increment_kg: ex.default_weight_increment_kg,
            fatigue_multiplier: ex.fatigue_multiplier,
          },
        })
        .run();

      db.delete(exerciseMuscles)
        .where(eq(exerciseMuscles.exercise_id, ex.id))
        .run();

      for (const em of ex.muscles) {
        db.insert(exerciseMuscles)
          .values({
            exercise_id: ex.id,
            muscle_id: em.muscle_id,
            role: em.role,
            activation_factor: em.activation_factor,
          })
          .run();
      }
    }

    db.update(userSettings)
      .set({ catalog_seed_version: CURRENT_CATALOG_VERSION })
      .where(eq(userSettings.id, 1))
      .run();
  });
}
