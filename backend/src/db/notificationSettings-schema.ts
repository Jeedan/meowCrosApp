import {
	boolean,
	integer,
	pgTable,
	text,
	time,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth-schema.ts";

export const notificationSettings = pgTable("notification_settings", {
	id: uuid("id").defaultRandom().primaryKey(),
	userId: text("user_id")
		.unique()
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
	intervalMinutes: integer("interval_minutes").default(180).notNull(),
	isEnabled: boolean("is_enabled").default(true).notNull(),
	startTime: time("start_time", { precision: 0 }).notNull(),
	endTime: time("end_time", { precision: 0 }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.defaultNow()
		.notNull()
		.$onUpdate(() => new Date()),
});
