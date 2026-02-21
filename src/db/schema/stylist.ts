import { relations } from "drizzle-orm";
import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createId } from "@paralleldrive/cuid2";
import { weeklySchedule, scheduleOverrides } from "./schedule";
import { appointments } from "./appointment";
import { bookingLinks } from "./booking-link";

export const stylists = pgTable("stylists", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  businessName: text("business_name"),
  timezone: text("timezone").notNull().default("Europe/Madrid"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const stylistsRelations = relations(stylists, ({ many }) => ({
  weeklySchedule: many(weeklySchedule),
  scheduleOverrides: many(scheduleOverrides),
  appointments: many(appointments),
  bookingLinks: many(bookingLinks),
}));

export type Stylist = typeof stylists.$inferSelect;
export type NewStylist = typeof stylists.$inferInsert;