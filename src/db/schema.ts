import {
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
} from 'drizzle-orm/sqlite-core';

export const muscles = sqliteTable('muscles', {
  id: text('id').primaryKey(),
  name_es: text('name_es').notNull(),
  svg_slug: text('svg_slug').notNull(),
  base_recovery_hours: integer('base_recovery_hours').notNull().default(48),
});

export const exercises = sqliteTable('exercises', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  name_es: text('name_es').notNull(),
  force: text('force'),
  level: text('level').notNull(),
  mechanic: text('mechanic'),
  equipment: text('equipment'),
  category: text('category').notNull(),
  tracking_type: text('tracking_type').notNull().default('weight_reps'),
  movement_pattern: text('movement_pattern').notNull().default('isolation_upper'),
  load_input_mode: text('load_input_mode').notNull().default('total'),
  instructions: text('instructions').notNull().default('[]'),
  common_mistakes: text('common_mistakes').notNull().default('[]'),
  images: text('images').notNull().default('[]'),
  default_rest_seconds: integer('default_rest_seconds').notNull().default(90),
  default_weight_increment_kg: real('default_weight_increment_kg').notNull().default(2.5),
  fatigue_multiplier: real('fatigue_multiplier').notNull().default(1.0),
  is_custom: integer('is_custom').notNull().default(0),
  is_archived: integer('is_archived').notNull().default(0),
});

export const exerciseMuscles = sqliteTable(
  'exercise_muscles',
  {
    exercise_id: text('exercise_id')
      .notNull()
      .references(() => exercises.id, { onDelete: 'cascade' }),
    muscle_id: text('muscle_id')
      .notNull()
      .references(() => muscles.id, { onDelete: 'restrict' }),
    role: text('role').notNull(),
    activation_factor: real('activation_factor').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.exercise_id, table.muscle_id] }),
    index('idx_exercise_muscles_muscle_role').on(table.muscle_id, table.role),
  ]
);

export const routines = sqliteTable('routines', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  estimated_minutes: integer('estimated_minutes').notNull().default(60),
  scheduled_days: text('scheduled_days').notNull().default('[]'),
  sort_order: integer('sort_order').notNull().default(0),
  created_at: integer('created_at').notNull(),
  updated_at: integer('updated_at').notNull(),
});

export const routineExercises = sqliteTable('routine_exercises', {
  id: text('id').primaryKey(),
  routine_id: text('routine_id')
    .notNull()
    .references(() => routines.id, { onDelete: 'cascade' }),
  exercise_id: text('exercise_id')
    .notNull()
    .references(() => exercises.id, { onDelete: 'restrict' }),
  sort_order: integer('sort_order').notNull(),
  superset_group: text('superset_group'),
  target_sets: integer('target_sets').notNull().default(3),
  target_reps_min: integer('target_reps_min').notNull().default(8),
  target_reps_max: integer('target_reps_max').notNull().default(12),
  rest_seconds: integer('rest_seconds').notNull().default(90),
  progression_rule: text('progression_rule').notNull().default('double'),
  weight_increment_kg: real('weight_increment_kg').notNull().default(2.5),
  notes: text('notes'),
});

export const workoutSessions = sqliteTable(
  'workout_sessions',
  {
    id: text('id').primaryKey(),
    routine_id: text('routine_id').references(() => routines.id, {
      onDelete: 'set null',
    }),
    name: text('name').notNull(),
    started_at: integer('started_at').notNull(),
    finished_at: integer('finished_at'),
    energy_level: integer('energy_level'),
    available_minutes: integer('available_minutes'),
    bodyweight_kg: real('bodyweight_kg'),
    notes: text('notes'),
  },
  (table) => [index('idx_workout_sessions_finished').on(table.finished_at)]
);

export const workoutExercises = sqliteTable('workout_exercises', {
  id: text('id').primaryKey(),
  session_id: text('session_id')
    .notNull()
    .references(() => workoutSessions.id, { onDelete: 'cascade' }),
  exercise_id: text('exercise_id')
    .notNull()
    .references(() => exercises.id, { onDelete: 'restrict' }),
  substituted_from_id: text('substituted_from_id').references(() => exercises.id, {
    onDelete: 'set null',
  }),
  sort_order: integer('sort_order').notNull(),
  superset_group: text('superset_group'),
  notes: text('notes'),
});

export const workoutSets = sqliteTable(
  'workout_sets',
  {
    id: text('id').primaryKey(),
    workout_exercise_id: text('workout_exercise_id')
      .notNull()
      .references(() => workoutExercises.id, { onDelete: 'cascade' }),
    exercise_id: text('exercise_id')
      .notNull()
      .references(() => exercises.id, { onDelete: 'restrict' }),
    set_number: integer('set_number').notNull(),
    set_type: text('set_type').notNull().default('working'),
    weight_kg: real('weight_kg'),
    reps: integer('reps'),
    rir: integer('rir'),
    duration_seconds: integer('duration_seconds'),
    is_completed: integer('is_completed').notNull().default(0),
    completed_at: integer('completed_at'),
  },
  (table) => [
    index('idx_workout_sets_exercise_completed').on(
      table.exercise_id,
      table.completed_at
    ),
  ]
);

export const userSettings = sqliteTable('user_settings', {
  id: integer('id').primaryKey().default(1),
  weight_unit: text('weight_unit').notNull().default('kg'),
  language: text('language').notNull().default('es'),
  default_rest_seconds: integer('default_rest_seconds').notNull().default(90),
  recovery_factor: real('recovery_factor').notNull().default(1.0),
  current_bodyweight_kg: real('current_bodyweight_kg'),
  body_map_gender: text('body_map_gender').notNull().default('male'),
  available_equipment: text('available_equipment').notNull().default('[]'),
  rest_sound_enabled: integer('rest_sound_enabled').notNull().default(1),
  rest_vibration_enabled: integer('rest_vibration_enabled').notNull().default(1),
  catalog_seed_version: integer('catalog_seed_version').notNull().default(0),
});
