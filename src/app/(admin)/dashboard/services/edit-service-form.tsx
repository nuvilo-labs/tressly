"use client";

import { useActionState, useEffect } from "react";
import { updateService, type ServiceFormState } from "@/lib/actions/services";
import type { Service } from "@/db/schema";

const initialState: ServiceFormState = {
  success: false,
  message: "",
};

export function EditServiceForm({
  service,
  onDone,
}: {
  service: Service;
  onDone: () => void;
}) {
  const [state, formAction, isPending] = useActionState(
    updateService,
    initialState
  );

  useEffect(() => {
    if (state.success) {
      onDone();
    }
  }, [state, onDone]);

  return (
    <form action={formAction} className="space-y-4">
      {/* Hidden ID */}
      <input type="hidden" name="id" value={service.id} />

      {/* Nombre */}
      <div>
        <label
          htmlFor={`edit-name-${service.id}`}
          className="block text-sm font-medium text-stone-700 mb-1"
        >
          Nombre *
        </label>
        <input
          type="text"
          id={`edit-name-${service.id}`}
          name="name"
          defaultValue={service.name}
          className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
        />
        {state.errors?.name && (
          <p className="text-red-500 text-xs mt-1">{state.errors.name}</p>
        )}
      </div>

      {/* Descripción */}
      <div>
        <label
          htmlFor={`edit-desc-${service.id}`}
          className="block text-sm font-medium text-stone-700 mb-1"
        >
          Descripción
        </label>
        <input
          type="text"
          id={`edit-desc-${service.id}`}
          name="description"
          defaultValue={service.description ?? ""}
          className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
        />
      </div>

      {/* Duración + Precio */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor={`edit-duration-${service.id}`}
            className="block text-sm font-medium text-stone-700 mb-1"
          >
            Duración (min) *
          </label>
          <input
            type="number"
            id={`edit-duration-${service.id}`}
            name="durationMin"
            min="5"
            step="5"
            defaultValue={service.durationMin}
            className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
          />
          {state.errors?.durationMin && (
            <p className="text-red-500 text-xs mt-1">
              {state.errors.durationMin}
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor={`edit-price-${service.id}`}
            className="block text-sm font-medium text-stone-700 mb-1"
          >
            Precio (€) *
          </label>
          <input
            type="number"
            id={`edit-price-${service.id}`}
            name="price"
            min="0"
            step="0.50"
            defaultValue={service.price}
            className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
          />
          {state.errors?.price && (
            <p className="text-red-500 text-xs mt-1">{state.errors.price}</p>
          )}
        </div>
      </div>

      {/* Error message */}
      {state.message && !state.success && (
        <p className="text-red-500 text-sm">{state.message}</p>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-stone-900 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-stone-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isPending ? "Guardando..." : "Guardar cambios"}
      </button>
    </form>
  );
}