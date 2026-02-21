"use server";

import { db } from "@/db";
import { weeklySchedule, stylists } from "@/db/schema";
import { eq, and } from "drizzle-orm";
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

export type TimeBlock = {
  id?: string;
  startTime: string; // "09:00"
  endTime: string;   // "17:00"
};

export type DaySchedule = {
  day: DayOfWeek;
  isActive: boolean;
  blocks: TimeBlock[];
};

export type ScheduleFormState = {
  success: boolean;
  message: string;
};

// ============================================================
// Helpers
// ============================================================

/** Obtiene el primer stylist (single-tenant por ahora) */
async function getStylistId(): Promise<string> {
  const [stylist] = await db.select({ id: stylists.id }).from(stylists).limit(1);
  if (!stylist) throw new Error("No stylist found");
  return stylist.id;
}

/** Valida un bloque horario */
function validateBlock(start: string, end: string): string | null {
  if (!start || !end) return "Hora de inicio y fin son obligatorias";
  if (start >= end) return "La hora de fin debe ser posterior a la de inicio";
  return null;
}

// ============================================================
// GET SCHEDULE
// ============================================================

export async function getWeeklySchedule(): Promise<DaySchedule[]> {
  const stylistId = await getStylistId();

  const allBlocks = await db
    .select()
    .from(weeklySchedule)
    .where(eq(weeklySchedule.stylistId, stylistId));

  const days: DayOfWeek[] = [
    "monday", "tuesday", "wednesday", "thursday",
    "friday", "saturday", "sunday",
  ];

  const dayLabels: Record<DayOfWeek, string> = {
    monday: "Lunes",
    tuesday: "Martes",
    wednesday: "Miércoles",
    thursday: "Jueves",
    friday: "Viernes",
    saturday: "Sábado",
    sunday: "Domingo",
  };

  return days.map((day) => {
    const dayBlocks = allBlocks
      .filter((b) => b.dayOfWeek === day)
      .map((b) => ({
        id: b.id,
        startTime: b.startTime,
        endTime: b.endTime,
      }));

    return {
      day,
      isActive: dayBlocks.some((b) => {
        const block = allBlocks.find((ab) => ab.id === b.id);
        return block?.isActive ?? false;
      }),
      blocks: dayBlocks.length > 0 ? dayBlocks : [],
    };
  });
}

// ============================================================
// SAVE FULL SCHEDULE (reemplaza todo)
// ============================================================

export async function saveWeeklySchedule(
  schedule: DaySchedule[]
): Promise<ScheduleFormState> {
  try {
    const stylistId = await getStylistId();

    // Validar bloques
    for (const day of schedule) {
      if (!day.isActive) continue;
      if (day.blocks.length === 0) {
        return {
          success: false,
          message: `${day.day}: si el día está activo, necesita al menos un bloque horario`,
        };
      }
      for (const block of day.blocks) {
        const error = validateBlock(block.startTime, block.endTime);
        if (error) {
          return { success: false, message: `${day.day}: ${error}` };
        }
      }
    }

    // Borrar horario existente
    await db
      .delete(weeklySchedule)
      .where(eq(weeklySchedule.stylistId, stylistId));

    // Insertar nuevos bloques
    const newBlocks = schedule.flatMap((day) =>
      day.blocks.map((block) => ({
        stylistId,
        dayOfWeek: day.day as DayOfWeek,
        startTime: block.startTime,
        endTime: block.endTime,
        isActive: day.isActive,
      }))
    );

    if (newBlocks.length > 0) {
      await db.insert(weeklySchedule).values(newBlocks);
    }

    revalidatePath("/dashboard/schedule");
    return { success: true, message: "Horario guardado" };
  } catch (error) {
    console.error("Error saving schedule:", error);
    return { success: false, message: "Error al guardar el horario" };
  }
}

// ============================================================
// TOGGLE DAY (activar/desactivar un día rápido)
// ============================================================

export async function toggleDay(
  day: DayOfWeek,
  isActive: boolean
): Promise<ScheduleFormState> {
  try {
    const stylistId = await getStylistId();

    const existing = await db
      .select()
      .from(weeklySchedule)
      .where(
        and(
          eq(weeklySchedule.stylistId, stylistId),
          eq(weeklySchedule.dayOfWeek, day)
        )
      );

    if (existing.length === 0 && isActive) {
      // Si no hay bloques y se activa, crear uno por defecto 9-17
      await db.insert(weeklySchedule).values({
        stylistId,
        dayOfWeek: day,
        startTime: "09:00",
        endTime: "17:00",
        isActive: true,
      });
    } else {
      // Toggle isActive en todos los bloques de ese día
      for (const block of existing) {
        await db
          .update(weeklySchedule)
          .set({ isActive })
          .where(eq(weeklySchedule.id, block.id));
      }
    }

    revalidatePath("/dashboard/schedule");
    return { success: true, message: `${day} actualizado` };
  } catch (error) {
    console.error("Error toggling day:", error);
    return { success: false, message: "Error al actualizar el día" };
  }
}