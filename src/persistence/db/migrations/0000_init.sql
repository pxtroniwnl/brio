CREATE TABLE `body_weight` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`kg` real NOT NULL,
	`recorded_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `profile` (
	`id` integer PRIMARY KEY NOT NULL,
	`goal` text NOT NULL,
	`experience` text NOT NULL,
	`weekly_goal` integer NOT NULL,
	`sex` text NOT NULL,
	`age` integer NOT NULL,
	`unit` text DEFAULT 'kg' NOT NULL,
	`reminder` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `session` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`started_at` integer NOT NULL,
	`ended_at` integer,
	`source` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `session_started_at` ON `session` (`started_at`);--> statement-breakpoint
CREATE TABLE `session_exercise` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`session_id` integer NOT NULL,
	`exercise_id` text NOT NULL,
	`position` integer NOT NULL,
	`rest_sec` integer NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `session`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `session_exercise_session` ON `session_exercise` (`session_id`);--> statement-breakpoint
CREATE TABLE `workout_set` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`session_exercise_id` integer NOT NULL,
	`position` integer NOT NULL,
	`weight_kg` real NOT NULL,
	`reps` integer NOT NULL,
	`done_at` integer,
	FOREIGN KEY (`session_exercise_id`) REFERENCES `session_exercise`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `workout_set_exercise` ON `workout_set` (`session_exercise_id`);