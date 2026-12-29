CREATE TABLE `price_history` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`subscription_id` integer NOT NULL,
	`amount_cents` integer NOT NULL,
	`effective_date` text NOT NULL,
	FOREIGN KEY (`subscription_id`) REFERENCES `subscriptions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`currency` text DEFAULT 'USD' NOT NULL,
	`billing_cycle` text NOT NULL,
	`next_renewal_date` text NOT NULL,
	`category` text DEFAULT 'Other' NOT NULL,
	`notes` text,
	`status` text DEFAULT 'active' NOT NULL,
	`calendar_event_id` text,
	`reminder_mode` text DEFAULT 'calendar' NOT NULL,
	`created_at` text NOT NULL
);
