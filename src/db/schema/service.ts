import { relations } from "drizzle-orm";
import { pgTable, text, integer, numeric, boolean, timestamp } from "drizzle-orm/pg-core";
import { createId } from "@paralleldrive/cuid2";
import { appointments } from "./appointment";
import { bookingLinks } from "./booking-link";

export const services = pgTable("services", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  name: text("name").notNull(),
  description: text("description"),
  durationMin: integer("duration_min").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const servicesRelations = relations(services, ({ many }) => ({
  appointments: many(appointments),
  bookingLinks: many(bookingLinks),
}));

export type Service = typeof services.$inferSelect;
export type NewService = typeof services.$inferInsert;