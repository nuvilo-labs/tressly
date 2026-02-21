import { relations } from "drizzle-orm";
import { pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createId } from "@paralleldrive/cuid2";
import { appointments } from "./appointment";
import { bookingLinks } from "./booking-link";

export const clients = pgTable("clients", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex("clients_phone_unique").on(table.phone),
]);

export const clientsRelations = relations(clients, ({ many }) => ({
  appointments: many(appointments),
  bookingLinks: many(bookingLinks),
}));

export type Client = typeof clients.$inferSelect;
export type NewClient = typeof clients.$inferInsert;