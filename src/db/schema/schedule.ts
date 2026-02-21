import { relations } from "drizzle-orm";
import { pgTable, text, boolean, timestamp, index } from "drizzle-orm/pg-core";
import { createId } from "@paralleldrive/cuid2";
import { dayOfWeekEnum } from "./enums";
import { stylists } from "./stylist";

export const weeklySchedule = pgTable("weekly_schedule", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  stylistId: text("stylist_id").notNull().references(() => stylists.id, { onDelete: "cascade" }),
  dayOfWeek: dayOfWeekEnum("day_of_week").notNull(),
  startTime: text("start_time").notNull(),  // "09:00"
  endTime: text("end_time").notNull(),      // "14:00"
  isActive: boolean("is_active").notNull().default(true),
}, (table) => [
  index("weekly_schedule_stylist_day_idx").on(table.stylistId, table.dayOfWeek),
]);

export const weeklyScheduleRelations = relations(weeklySchedule, ({ one }) => ({
  stylist: one(stylists, {
    fields: [weeklySchedule.stylistId],
    references: [stylists.id],
  }),
}));

export const scheduleOverrides = pgTable("schedule_overrides", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  stylistId: text("stylist_id").notNull().references(() => stylists.id, { onDelete: "cascade" }),
  date: timestamp("date", { mode: "date", withTimezone: true }).notNull(),
  isAvailable: boolean("is_available").notNull().default(false),
  startTime: text("start_time"),
  endTime: text("end_time"),
  reason: text("reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("schedule_overrides_stylist_date_idx").on(table.stylistId, table.date),
]);

export const scheduleOverridesRelations = relations(scheduleOverrides, ({ one }) => ({
  stylist: one(stylists, {
    fields: [scheduleOverrides.stylistId],
    references: [stylists.id],
  }),
}));