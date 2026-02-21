import { relations } from "drizzle-orm";
import {
  pgTable, text, boolean, timestamp,
  uniqueIndex, index,
} from "drizzle-orm/pg-core";
import { createId } from "@paralleldrive/cuid2";
import { bookingLinkStatusEnum } from "./enums";
import { stylists } from "./stylist";
import { clients } from "./client";
import { services } from "./service";
import { appointments } from "./appointment";

export const bookingLinks = pgTable("booking_links", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  token: text("token").notNull().$defaultFn(() => createId()),
  stylistId: text("stylist_id").notNull().references(() => stylists.id, { onDelete: "cascade" }),
  clientId: text("client_id").references(() => clients.id, { onDelete: "set null" }),
  serviceId: text("service_id").notNull().references(() => services.id, { onDelete: "restrict" }),
  status: bookingLinkStatusEnum("status").notNull().default("active"),
  message: text("message"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex("booking_links_token_unique").on(table.token),
  index("booking_links_status_idx").on(table.status),
]);

export const bookingLinkSlots = pgTable("booking_link_slots", {
  id: text("id").primaryKey().$defaultFn(() => createId()),
  bookingLinkId: text("booking_link_id").notNull().references(() => bookingLinks.id, { onDelete: "cascade" }),
  startTime: timestamp("start_time", { withTimezone: true }).notNull(),
  endTime: timestamp("end_time", { withTimezone: true }).notNull(),
  isSelected: boolean("is_selected").notNull().default(false),
}, (table) => [
  index("booking_link_slots_link_idx").on(table.bookingLinkId),
]);

export const bookingLinksRelations = relations(bookingLinks, ({ one, many }) => ({
  stylist: one(stylists, {
    fields: [bookingLinks.stylistId],
    references: [stylists.id],
  }),
  client: one(clients, {
    fields: [bookingLinks.clientId],
    references: [clients.id],
  }),
  service: one(services, {
    fields: [bookingLinks.serviceId],
    references: [services.id],
  }),
  slots: many(bookingLinkSlots),
  appointments: many(appointments),
}));

export const bookingLinkSlotsRelations = relations(bookingLinkSlots, ({ one }) => ({
  bookingLink: one(bookingLinks, {
    fields: [bookingLinkSlots.bookingLinkId],
    references: [bookingLinks.id],
  }),
}));

export type BookingLink = typeof bookingLinks.$inferSelect;
export type BookingLinkSlot = typeof bookingLinkSlots.$inferSelect;