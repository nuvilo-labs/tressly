"use client";

import { useActionState, useRef, useEffect } from "react";
import { createService, type ServiceFormState } from "@/lib/actions/services";

const initialState: ServiceFormState = {
  success: false,
  message: "",
};

export function ServiceForm() {
  const [state, formAction, isPending] = useActionState(
    createService,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);

  // Limpia el formulario después de crear con éxito
  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {/* Nombre */}
      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-stone-700 mb-1"
        >
          Nombre *
        </label>
        <input
          type="text"
          id="name"
          name="name"
          placeholder="Ej: Corte + Secado"
          className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
        />
        {state.errors?.name && (
          <p className="text-red-500 text-xs mt-1">{state.errors.name}</p>
        )}
      </div>

      {/* Descripción */}
      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-stone-700 mb-1"
        >
          Descripción
        </label>
        <input
          type="text"
          id="description"
          name="description"
          placeholder="Opcional"
          className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
        />
      </div>

      {/* Duración + Precio en fila */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="durationMin"
            className="block text-sm font-medium text-stone-700 mb-1"
          >
            Duración (min) *
          </label>
          <input
            type="number"
            id="durationMin"
            name="durationMin"
            min="5"
            step="5"
            placeholder="45"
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
            htmlFor="price"
            className="block text-sm font-medium text-stone-700 mb-1"
          >
            Precio (€) *
          </label>
          <input
            type="number"
            id="price"
            name="price"
            min="0"
            step="0.50"
            placeholder="22.00"
            className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
          />
          {state.errors?.price && (
            <p className="text-red-500 text-xs mt-1">{state.errors.price}</p>
          )}
        </div>
      </div>

      {/* Mensaje de estado */}
      {state.message && (
        <p
          className={`text-sm ${
            state.success ? "text-green-600" : "text-red-500"
          }`}
        >
          {state.message}
        </p>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-stone-900 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-stone-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isPending ? "Creando..." : "Crear servicio"}
      </button>
    </form>
  );
}