CREATE TABLE `exercise_muscles` (
	`exercise_id` text NOT NULL,
	`muscle_id` text NOT NULL,
	`role` text NOT NULL,
	`activation_factor` real NOT NULL,
	PRIMARY KEY(`exercise_id`, `muscle_id`),
	FOREIGN KEY (`exercise_id`) REFERENCES `exercises`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`muscle_id`) REFERENCES `muscles`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE INDEX `idx_exercise_muscles_muscle_role` ON `exercise_muscles` (`muscle_id`,`role`);--> statement-breakpoint
CREATE TABLE `exercises` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`name_es` text NOT NULL,
	`force` text,
	`level` text NOT NULL,
	`mechanic` text,
	`equipment` text,
	`category` text NOT NULL,
	`tracking_type` text DEFAULT 'weight_reps' NOT NULL,
	`movement_pattern` text DEFAULT 'isolation_upper' NOT NULL,
	`load_input_mode` text DEFAULT 'total' NOT NULL,
	`instructions` text DEFAULT '[]' NOT NULL,
	`common_mistakes` text DEFAULT '[]' NOT NULL,
	`images` text DEFAULT '[]' NOT NULL,
	`default_rest_seconds` integer DEFAULT 90 NOT NULL,
	`default_weight_increment_kg` real DEFAULT 2.5 NOT NULL,
	`fatigue_multiplier` real DEFAULT 1 NOT NULL,
	`is_custom` integer DEFAULT 0 NOT NULL,
	`is_archived` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `muscles` (
	`id` text PRIMARY KEY NOT NULL,
	`name_es` text NOT NULL,
	`svg_slug` text NOT NULL,
	`base_recovery_hours` integer DEFAULT 48 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `routine_exercises` (
	`id` text PRIMARY KEY NOT NULL,
	`routine_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`sort_order` integer NOT NULL,
	`superset_group` text,
	`target_sets` integer DEFAULT 3 NOT NULL,
	`target_reps_min` integer DEFAULT 8 NOT NULL,
	`target_reps_max` integer DEFAULT 12 NOT NULL,
	`rest_seconds` integer DEFAULT 90 NOT NULL,
	`progression_rule` text DEFAULT 'double' NOT NULL,
	`weight_increment_kg` real DEFAULT 2.5 NOT NULL,
	`notes` text,
	FOREIGN KEY (`routine_id`) REFERENCES `routines`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`exercise_id`) REFERENCES `exercises`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE TABLE `routines` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`estimated_minutes` integer DEFAULT 60 NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `user_settings` (
	`id` integer PRIMARY KEY DEFAULT 1 NOT NULL,
	`weight_unit` text DEFAULT 'kg' NOT NULL,
	`default_rest_seconds` integer DEFAULT 90 NOT NULL,
	`recovery_factor` real DEFAULT 1 NOT NULL,
	`current_bodyweight_kg` real,
	`body_map_gender` text DEFAULT 'male' NOT NULL,
	`available_equipment` text DEFAULT '[]' NOT NULL,
	`rest_sound_enabled` integer DEFAULT 1 NOT NULL,
	`rest_vibration_enabled` integer DEFAULT 1 NOT NULL,
	`catalog_seed_version` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `workout_exercises` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`substituted_from_id` text,
	`sort_order` integer NOT NULL,
	`superset_group` text,
	`notes` text,
	FOREIGN KEY (`session_id`) REFERENCES `workout_sessions`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`exercise_id`) REFERENCES `exercises`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`substituted_from_id`) REFERENCES `exercises`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE TABLE `workout_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`routine_id` text,
	`name` text NOT NULL,
	`started_at` integer NOT NULL,
	`finished_at` integer,
	`energy_level` integer,
	`available_minutes` integer,
	`bodyweight_kg` real,
	`notes` text,
	FOREIGN KEY (`routine_id`) REFERENCES `routines`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `idx_workout_sessions_finished` ON `workout_sessions` (`finished_at`);--> statement-breakpoint
CREATE TABLE `workout_sets` (
	`id` text PRIMARY KEY NOT NULL,
	`workout_exercise_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`set_number` integer NOT NULL,
	`set_type` text DEFAULT 'working' NOT NULL,
	`weight_kg` real,
	`reps` integer,
	`rir` integer,
	`duration_seconds` integer,
	`is_completed` integer DEFAULT 0 NOT NULL,
	`completed_at` integer,
	FOREIGN KEY (`workout_exercise_id`) REFERENCES `workout_exercises`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`exercise_id`) REFERENCES `exercises`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE INDEX `idx_workout_sets_exercise_completed` ON `workout_sets` (`exercise_id`,`completed_at`);