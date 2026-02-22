import { relations } from "drizzle-orm";
import { pgTable, text, timestamp, boolean, index } from "drizzle-orm/pg-core";
import { createId } from "@paralleldrive/cuid2";
import { dayOfWeekEnum } from "./enums";
import { stylists } from "./stylist";
import { services } from "./service";

/**
 * SERVICE SLOT — Huecos pre-definidos por servicio
 *
 * La peluquera organiza su semana tipo asignando huecos a servicios.
 * Ej: Lunes 09:00-11:00 → Mechas, Lunes 14:00-14:30 → Corte
 *
 * Estos huecos son los que se ofrecen a las clientas.
 * Cuando una clienta reserva un hueco, se crea una cita (appointment)
 * y el hueco se marca como ocupado (isBooked = true).
 */
export const serviceSlots = pgTable("service_slots", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  stylistId: text("stylist_id").notNull().references(() => stylists.id, { onDelete: "cascade" }),
  serviceId: text("service_id").notNull().references(() => services.id, { onDelete: "cascade" }),
  dayOfWeek: dayOfWeekEnum("day_of_week").notNull(),
  startTime: text("start_time").notNull(),  // "09:00"
  endTime: text("end_time").notNull(),      // "11:00"
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("service_slots_stylist_day_idx").on(table.stylistId, table.dayOfWeek),
  index("service_slots_service_idx").on(table.serviceId),
]);

export const serviceSlotsRelations = relations(serviceSlots, ({ one }) => ({
  stylist: one(stylists, {
    fields: [serviceSlots.stylistId],
    references: [stylists.id],
  }),
  service: one(services, {
    fields: [serviceSlots.serviceId],
    references: [services.id],
  }),
}));

export type ServiceSlot = typeof serviceSlots.$inferSelect;
export type NewServiceSlot = typeof serviceSlots.$inferInsert;