"use server";

import { db } from "@/db";
import { services } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

// ============================================================
// Tipos para los formularios
// ============================================================

export type ServiceFormState = {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
};

// ============================================================
// CREATE
// ============================================================

export async function createService(
  _prevState: ServiceFormState,
  formData: FormData
): Promise<ServiceFormState> {
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const durationMin = parseInt(formData.get("durationMin") as string);
  const price = formData.get("price") as string;

  // Validación básica
  const errors: Record<string, string> = {};
  if (!name?.trim()) errors.name = "El nombre es obligatorio";
  if (!durationMin || durationMin < 5) errors.durationMin = "Mínimo 5 minutos";
  if (!price || parseFloat(price) < 0) errors.price = "El precio no puede ser negativo";

  if (Object.keys(errors).length > 0) {
    return { success: false, message: "Corrige los errores", errors };
  }

  try {
    await db.insert(services).values({
      name: name.trim(),
      description: description?.trim() || null,
      durationMin,
      price,
    });

    revalidatePath("/dashboard/services");
    return { success: true, message: "Servicio creado" };
  } catch (error) {
    console.error("Error creating service:", error);
    return { success: false, message: "Error al crear el servicio" };
  }
}

// ============================================================
// UPDATE
// ============================================================

export async function updateService(
  _prevState: ServiceFormState,
  formData: FormData
): Promise<ServiceFormState> {
  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const durationMin = parseInt(formData.get("durationMin") as string);
  const price = formData.get("price") as string;

  const errors: Record<string, string> = {};
  if (!name?.trim()) errors.name = "El nombre es obligatorio";
  if (!durationMin || durationMin < 5) errors.durationMin = "Mínimo 5 minutos";
  if (!price || parseFloat(price) < 0) errors.price = "El precio no puede ser negativo";

  if (Object.keys(errors).length > 0) {
    return { success: false, message: "Corrige los errores", errors };
  }

  try {
    await db
      .update(services)
      .set({
        name: name.trim(),
        description: description?.trim() || null,
        durationMin,
        price,
        updatedAt: new Date(),
      })
      .where(eq(services.id, id));

    revalidatePath("/dashboard/services");
    return { success: true, message: "Servicio actualizado" };
  } catch (error) {
    console.error("Error updating service:", error);
    return { success: false, message: "Error al actualizar el servicio" };
  }
}

// ============================================================
// TOGGLE ACTIVE (soft delete)
// ============================================================

export async function toggleServiceActive(id: string, isActive: boolean) {
  try {
    await db
      .update(services)
      .set({ isActive: !isActive, updatedAt: new Date() })
      .where(eq(services.id, id));

    revalidatePath("/dashboard/services");
    return { success: true };
  } catch (error) {
    console.error("Error toggling service:", error);
    return { success: false };
  }
}

// ============================================================
// UPDATE SORT ORDER
// ============================================================

export async function updateServiceOrder(orderedIds: string[]) {
  try {
    // Actualiza el sortOrder de cada servicio según su posición
    await Promise.all(
      orderedIds.map((id, index) =>
        db
          .update(services)
          .set({ sortOrder: index, updatedAt: new Date() })
          .where(eq(services.id, id))
      )
    );

    revalidatePath("/dashboard/services");
    return { success: true };
  } catch (error) {
    console.error("Error updating order:", error);
    return { success: false };
  }
}