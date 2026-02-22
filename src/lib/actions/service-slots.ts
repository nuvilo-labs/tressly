"use server";

import { db } from "@/db";
import { serviceSlots, services, stylists } from "@/db/schema";
import { eq, and, asc } from "drizzle-orm";
import { revalidatePath } from "next/cache";

// ============================================================
// Tipos
// ============================================================

type DayOfWeek =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export type SlotWithService = {
  id: string;
  serviceId: string;
  serviceName: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  isActive: boolean;
};

export type SlotFormState = {
  success: boolean;
  message: string;
};

// ============================================================
// Helpers
// ============================================================

async function getStylistId(): Promise<string> {
  const [stylist] = await db.select({ id: stylists.id }).from(stylists).limit(1);
  if (!stylist) throw new Error("No stylist found");
  return stylist.id;
}

// ============================================================
// GET SLOTS (agrupados por día)
// ============================================================

export async function getServiceSlots(): Promise<SlotWithService[]> {
  const stylistId = await getStylistId();

  const slots = await db
    .select({
      id: serviceSlots.id,
      serviceId: serviceSlots.serviceId,
      serviceName: services.name,
      dayOfWeek: serviceSlots.dayOfWeek,
      startTime: serviceSlots.startTime,
      endTime: serviceSlots.endTime,
      isActive: serviceSlots.isActive,
    })
    .from(serviceSlots)
    .innerJoin(services, eq(serviceSlots.serviceId, services.id))
    .where(eq(serviceSlots.stylistId, stylistId))
    .orderBy(asc(serviceSlots.startTime));

  return slots as SlotWithService[];
}

// ============================================================
// GET ACTIVE SERVICES (para el selector)
// ============================================================

export async function getActiveServices() {
  return db
    .select({ id: services.id, name: services.name, durationMin: services.durationMin })
    .from(services)
    .where(eq(services.isActive, true))
    .orderBy(asc(services.sortOrder));
}

// ============================================================
// ADD SLOT
// ============================================================

export async function addServiceSlot(
  formData: FormData
): Promise<SlotFormState> {
  const serviceId = formData.get("serviceId") as string;
  const dayOfWeek = formData.get("dayOfWeek") as string;
  const startTime = formData.get("startTime") as string;
  const endTime = formData.get("endTime") as string;

  if (!serviceId) return { success: false, message: "Selecciona un servicio" };
  if (!dayOfWeek) return { success: false, message: "Selecciona un día" };
  if (!startTime || !endTime) return { success: false, message: "Indica hora de inicio y fin" };
  if (startTime >= endTime) return { success: false, message: "La hora de fin debe ser posterior" };

  try {
    const stylistId = await getStylistId();

    // Comprobar solapamiento con otros huecos del mismo día
    const existingSlots = await db
      .select()
      .from(serviceSlots)
      .where(
        and(
          eq(serviceSlots.stylistId, stylistId),
          eq(serviceSlots.dayOfWeek, dayOfWeek as DayOfWeek),
          eq(serviceSlots.isActive, true)
        )
      );

    const overlapping = existingSlots.find(
      (slot) => startTime < slot.endTime && endTime > slot.startTime
    );

    if (overlapping) {
      return {
        success: false,
        message: `Se solapa con otro hueco (${overlapping.startTime} - ${overlapping.endTime})`,
      };
    }

    await db.insert(serviceSlots).values({
      stylistId,
      serviceId,
      dayOfWeek: dayOfWeek as DayOfWeek,
      startTime,
      endTime,
    });

    revalidatePath("/dashboard/planner");
    return { success: true, message: "Hueco añadido" };
  } catch (error) {
    console.error("Error adding slot:", error);
    return { success: false, message: "Error al añadir el hueco" };
  }
}

// ============================================================
// DELETE SLOT
// ============================================================

export async function deleteServiceSlot(id: string): Promise<SlotFormState> {
  try {
    await db.delete(serviceSlots).where(eq(serviceSlots.id, id));
    revalidatePath("/dashboard/planner");
    return { success: true, message: "Hueco eliminado" };
  } catch (error) {
    console.error("Error deleting slot:", error);
    return { success: false, message: "Error al eliminar el hueco" };
  }
}

// ============================================================
// COPY DAY TO OTHER DAYS
// ============================================================

export async function copyDaySlots(
  sourceDay: DayOfWeek,
  targetDays: DayOfWeek[]
): Promise<SlotFormState> {
  try {
    const stylistId = await getStylistId();

    // Obtener slots del día origen
    const sourceSlots = await db
      .select()
      .from(serviceSlots)
      .where(
        and(
          eq(serviceSlots.stylistId, stylistId),
          eq(serviceSlots.dayOfWeek, sourceDay)
        )
      );

    if (sourceSlots.length === 0) {
      return { success: false, message: "El día origen no tiene huecos" };
    }

    for (const targetDay of targetDays) {
      // Borrar slots existentes del día destino
      await db
        .delete(serviceSlots)
        .where(
          and(
            eq(serviceSlots.stylistId, stylistId),
            eq(serviceSlots.dayOfWeek, targetDay)
          )
        );

      // Copiar slots
      const newSlots = sourceSlots.map((slot) => ({
        stylistId,
        serviceId: slot.serviceId,
        dayOfWeek: targetDay,
        startTime: slot.startTime,
        endTime: slot.endTime,
        isActive: slot.isActive,
      }));

      await db.insert(serviceSlots).values(newSlots);
    }

    revalidatePath("/dashboard/planner");
    return { success: true, message: `Copiado a ${targetDays.length} días` };
  } catch (error) {
    console.error("Error copying slots:", error);
    return { success: false, message: "Error al copiar" };
  }
}
