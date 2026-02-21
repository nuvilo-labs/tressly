import { relations } from "drizzle-orm";
import { pgTable, text, timestamp, index } from "drizzle-orm/pg-core";
import { createId } from "@paralleldrive/cuid2";
import { appointmentStatusEnum } from "./enums";
import { stylists } from "./stylist";
import { clients } from "./client";
import { services } from "./service";
import { bookingLinks } from "./booking-link";

export const appointments = pgTable("appointments", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  stylistId: text("stylist_id").notNull().references(() => stylists.id, { onDelete: "cascade" }),
  clientId: text("client_id").notNull().references(() => clients.id, { onDelete: "cascade" }),
  serviceId: text("service_id").notNull().references(() => services.id, { onDelete: "restrict" }),
  startTime: timestamp("start_time", { withTimezone: true }).notNull(),
  endTime: timestamp("end_time", { withTimezone: true }).notNull(),
  status: appointmentStatusEnum("status").notNull().default("pending"),
  bookingLinkId: text("booking_link_id").references(() => bookingLinks.id, { onDelete: "set null" }),
  clientNotes: text("client_notes"),
  stylistNotes: text("stylist_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("appointments_stylist_time_idx").on(table.stylistId, table.startTime),
  index("appointments_client_idx").on(table.clientId),
  index("appointments_status_idx").on(table.status),
]);

export const appointmentsRelations = relations(appointments, ({ one }) => ({
  stylist: one(stylists, {
    fields: [appointments.stylistId],
    references: [stylists.id],
  }),
  client: one(clients, {
    fields: [appointments.clientId],
    references: [clients.id],
  }),
  service: one(services, {
    fields: [appointments.serviceId],
    references: [services.id],
  }),
  bookingLink: one(bookingLinks, {
    fields: [appointments.bookingLinkId],
    references: [bookingLinks.id],
  }),
}));

export type Appointment = typeof appointments.$inferSelect;
export type NewAppointment = typeof appointments.$inferInsert;