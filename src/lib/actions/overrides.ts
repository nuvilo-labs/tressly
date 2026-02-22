"use server";

import { db } from "@/db";
import { scheduleOverrides, stylists } from "@/db/schema";
import { eq, gte, asc } from "drizzle-orm";
import { revalidatePath } from "next/cache";

// ============================================================
// Tipos
// ============================================================

export type OverrideFormState = {
  success: boolean;
  message: string;
};

export type OverrideData = {
  id: string;
  date: Date;
  isAvailable: boolean;
  startTime: string | null;
  endTime: string | null;
  reason: string | null;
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
// GET OVERRIDES (desde hoy en adelante)
// ============================================================

export async function getUpcomingOverrides(): Promise<OverrideData[]> {
  const stylistId = await getStylistId();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overrides = await db
    .select()
    .from(scheduleOverrides)
    .where(
      eq(scheduleOverrides.stylistId, stylistId),
    )
    .orderBy(asc(scheduleOverrides.date));

  // Filtrar desde hoy (comparación en JS porque el timestamp tiene timezone)
  return overrides
    .filter((o) => new Date(o.date) >= today)
    .map((o) => ({
      id: o.id,
      date: new Date(o.date),
      isAvailable: o.isAvailable,
      startTime: o.startTime,
      endTime: o.endTime,
      reason: o.reason,
    }));
}

// ============================================================
// CREATE OVERRIDE
// ============================================================

export async function createOverride(
  formData: FormData
): Promise<OverrideFormState> {
  const dateStr = formData.get("date") as string;
  const type = formData.get("type") as string; // "day_off" | "special_hours"
  const startTime = formData.get("startTime") as string;
  const endTime = formData.get("endTime") as string;
  const reason = formData.get("reason") as string;

  // Validación
  if (!dateStr) {
    return { success: false, message: "Selecciona una fecha" };
  }

  const date = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (date < today) {
    return { success: false, message: "No puedes añadir excepciones en el pasado" };
  }

  if (type === "special_hours") {
    if (!startTime || !endTime) {
      return { success: false, message: "Indica la hora de inicio y fin" };
    }
    if (startTime >= endTime) {
      return { success: false, message: "La hora de fin debe ser posterior a la de inicio" };
    }
  }

  try {
    const stylistId = await getStylistId();

    // Comprobar si ya existe una excepción para ese día
    const existing = await db
      .select()
      .from(scheduleOverrides)
      .where(eq(scheduleOverrides.stylistId, stylistId));

    const duplicate = existing.find(
      (o) =>
        new Date(o.date).toISOString().split("T")[0] ===
        date.toISOString().split("T")[0]
    );

    if (duplicate) {
      return {
        success: false,
        message: "Ya existe una excepción para ese día. Elimínala primero.",
      };
    }

    await db.insert(scheduleOverrides).values({
      stylistId,
      date,
      isAvailable: type === "special_hours",
      startTime: type === "special_hours" ? startTime : null,
      endTime: type === "special_hours" ? endTime : null,
      reason: reason?.trim() || null,
    });

    revalidatePath("/dashboard/schedule");
    return { success: true, message: "Excepción añadida" };
  } catch (error) {
    console.error("Error creating override:", error);
    return { success: false, message: "Error al crear la excepción" };
  }
}

// ============================================================
// DELETE OVERRIDE
// ============================================================

export async function deleteOverride(id: string): Promise<OverrideFormState> {
  try {
    await db.delete(scheduleOverrides).where(eq(scheduleOverrides.id, id));
    revalidatePath("/dashboard/schedule");
    return { success: true, message: "Excepción eliminada" };
  } catch (error) {
    console.error("Error deleting override:", error);
    return { success: false, message: "Error al eliminar la excepción" };
  }
}