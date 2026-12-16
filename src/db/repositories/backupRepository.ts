import { eq, inArray } from 'drizzle-orm';
import {
  serializeBackup,
  type BackupPayload,
} from '@/domain/backup';
import { db, sqlite } from '../client';
import {
  exerciseMuscles,
  exercises,
  routineExercises,
  routines,
  userSettings,
  workoutExercises,
  workoutSessions,
  workoutSets,
} from '../schema';

export function exportDatabaseBackup(): string {
  const settingsRows = db
    .select({
      id: userSettings.id,
      weight_unit: userSettings.weight_unit,
      language: userSettings.language,
      default_rest_seconds: userSettings.default_rest_seconds,
      recovery_factor: userSettings.recovery_factor,
      current_bodyweight_kg: userSettings.current_bodyweight_kg,
      body_map_gender: userSettings.body_map_gender,
      available_equipment: userSettings.available_equipment,
      rest_sound_enabled: userSettings.rest_sound_enabled,
      rest_vibration_enabled: userSettings.rest_vibration_enabled,
    })
    .from(userSettings)
    .where(eq(userSettings.id, 1))
    .all();

  const customExRows = db
    .select({
      id: exercises.id,
      name: exercises.name,
      name_es: exercises.name_es,
      force: exercises.force,
      level: exercises.level,
      mechanic: exercises.mechanic,
      equipment: exercises.equipment,
      category: exercises.category,
      tracking_type: exercises.tracking_type,
      movement_pattern: exercises.movement_pattern,
      load_input_mode: exercises.load_input_mode,
      instructions: exercises.instructions,
      common_mistakes: exercises.common_mistakes,
      images: exercises.images,
      default_rest_seconds: exercises.default_rest_seconds,
      default_weight_increment_kg: exercises.default_weight_increment_kg,
      fatigue_multiplier: exercises.fatigue_multiplier,
      is_archived: exercises.is_archived,
    })
    .from(exercises)
    .where(eq(exercises.is_custom, 1))
    .all();

  const customIds = customExRows.map((e) => e.id);
  const customMuscleRows =
    customIds.length > 0
      ? db
          .select()
          .from(exerciseMuscles)
          .where(inArray(exerciseMuscles.exercise_id, customIds))
          .all()
      : [];

  return serializeBackup({
    user_settings: settingsRows,
    custom_exercises: customExRows,
    custom_exercise_muscles: customMuscleRows,
    routines: db.select().from(routines).all(),
    routine_exercises: db.select().from(routineExercises).all(),
    workout_sessions: db.select().from(workoutSessions).all(),
    workout_exercises: db.select().from(workoutExercises).all(),
    workout_sets: db.select().from(workoutSets).all(),
  });
}

export function importDatabaseBackup(payload: BackupPayload): void {
  const { data } = payload;

  sqlite.withTransactionSync(() => {
    // 1. Limpieza en orden seguro de FKs (preservando el catálogo base is_custom = 0 y muscles)
    db.delete(workoutSets).run();
    db.delete(workoutExercises).run();
    db.delete(workoutSessions).run();
    db.delete(routineExercises).run();
    db.delete(routines).run();
    db.delete(exercises).where(eq(exercises.is_custom, 1)).run();

    // 2. Restaurar user_settings preservando catalog_seed_version
    const s = data.user_settings[0];
    if (s) {
      db.update(userSettings)
        .set({
          weight_unit: s.weight_unit === 'lb' ? 'lb' : 'kg',
          language: s.language === 'en' ? 'en' : 'es',
          default_rest_seconds: s.default_rest_seconds,
          recovery_factor: s.recovery_factor,
          current_bodyweight_kg: s.current_bodyweight_kg ?? null,
          body_map_gender: s.body_map_gender === 'female' ? 'female' : 'male',
          available_equipment: s.available_equipment ?? '[]',
          rest_sound_enabled: s.rest_sound_enabled ? 1 : 0,
          rest_vibration_enabled: s.rest_vibration_enabled ? 1 : 0,
        })
        .where(eq(userSettings.id, 1))
        .run();
    }

    // 3. Restaurar ejercicios custom y sus músculos
    for (const ex of data.custom_exercises) {
      db.insert(exercises)
        .values({
          ...ex,
          is_custom: 1,
        })
        .run();
    }
    for (const em of data.custom_exercise_muscles) {
      db.insert(exerciseMuscles).values(em).run();
    }

    // 4. Restaurar rutinas e ítems
    for (const r of data.routines) {
      db.insert(routines).values(r).run();
    }
    for (const re of data.routine_exercises) {
      db.insert(routineExercises).values(re).run();
    }

    // 5. Restaurar sesiones, ejercicios de sesión y series
    for (const ws of data.workout_sessions) {
      db.insert(workoutSessions).values(ws).run();
    }
    for (const we of data.workout_exercises) {
      db.insert(workoutExercises).values(we).run();
    }
    for (const st of data.workout_sets) {
      db.insert(workoutSets).values(st).run();
    }
  });
}
