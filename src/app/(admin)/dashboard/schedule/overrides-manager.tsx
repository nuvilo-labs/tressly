"use client";

import { useState } from "react";
import {
  createOverride,
  deleteOverride,
  type OverrideData,
} from "@/lib/actions/overrides";

const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(date));
};

export function OverridesManager({
  initialOverrides,
}: {
  initialOverrides: OverrideData[];
}) {
  const [overrides, setOverrides] = useState(initialOverrides);
  const [isAdding, setIsAdding] = useState(false);
  const [type, setType] = useState<"day_off" | "special_hours">("day_off");
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{
    text: string;
    success: boolean;
  } | null>(null);

  async function handleSubmit(formData: FormData) {
    setIsSaving(true);
    setMessage(null);
    formData.set("type", type);
    const result = await createOverride(formData);
    setMessage({ text: result.message, success: result.success });
    setIsSaving(false);

    if (result.success) {
      setIsAdding(false);
      // Recargar la página para obtener datos frescos
      window.location.reload();
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    const result = await deleteOverride(id);
    if (result.success) {
      setOverrides((prev) => prev.filter((o) => o.id !== id));
    }
    setDeletingId(null);
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-medium text-stone-900">Excepciones</h2>
          <p className="text-stone-500 text-sm mt-0.5">
            Días libres o con horario especial
          </p>
        </div>
        {!isAdding && (
          <button
            onClick={() => {
              setIsAdding(true);
              setMessage(null);
            }}
            className="bg-stone-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-stone-800 transition-colors"
          >
            + Añadir excepción
          </button>
        )}
      </div>

      {/* Formulario para añadir */}
      {isAdding && (
        <div className="bg-white rounded-xl border-2 border-stone-900 p-5 mb-4">
          <form action={handleSubmit} className="space-y-4">
            {/* Fecha */}
            <div>
              <label
                htmlFor="date"
                className="block text-sm font-medium text-stone-700 mb-1"
              >
                Fecha
              </label>
              <input
                type="date"
                id="date"
                name="date"
                min={new Date().toISOString().split("T")[0]}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
                required
              />
            </div>

            {/* Tipo */}
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">
                Tipo
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setType("day_off")}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium border-2 transition-colors ${
                    type === "day_off"
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-stone-200 text-stone-600 hover:border-stone-400"
                  }`}
                >
                  Día libre completo
                </button>
                <button
                  type="button"
                  onClick={() => setType("special_hours")}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium border-2 transition-colors ${
                    type === "special_hours"
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-stone-200 text-stone-600 hover:border-stone-400"
                  }`}
                >
                  Horario especial
                </button>
              </div>
            </div>

            {/* Horas (solo si es horario especial) */}
            {type === "special_hours" && (
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label
                    htmlFor="startTime"
                    className="block text-sm font-medium text-stone-700 mb-1"
                  >
                    Desde
                  </label>
                  <input
                    type="time"
                    id="startTime"
                    name="startTime"
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
                    required
                  />
                </div>
                <span className="text-stone-400 mt-6">—</span>
                <div className="flex-1">
                  <label
                    htmlFor="endTime"
                    className="block text-sm font-medium text-stone-700 mb-1"
                  >
                    Hasta
                  </label>
                  <input
                    type="time"
                    id="endTime"
                    name="endTime"
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
                    required
                  />
                </div>
              </div>
            )}

            {/* Motivo (opcional) */}
            <div>
              <label
                htmlFor="reason"
                className="block text-sm font-medium text-stone-700 mb-1"
              >
                Motivo (opcional)
              </label>
              <input
                type="text"
                id="reason"
                name="reason"
                placeholder="Ej: Médico, vacaciones, festivo..."
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
              />
            </div>

            {/* Error */}
            {message && !message.success && (
              <p className="text-red-500 text-sm">{message.text}</p>
            )}

            {/* Botones */}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 bg-stone-900 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-stone-800 transition-colors disabled:opacity-50"
              >
                {isSaving ? "Guardando..." : "Guardar"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setMessage(null);
                }}
                className="px-4 py-2.5 rounded-lg text-sm text-stone-600 hover:bg-stone-100 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de excepciones */}
      {overrides.length === 0 ? (
        <div className="bg-white rounded-xl border border-stone-200 p-6 text-center">
          <p className="text-stone-400 text-sm">
            No tienes excepciones programadas
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {overrides.map((override) => (
            <div
              key={override.id}
              className="bg-white rounded-xl border border-stone-200 p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                {/* Indicador visual */}
                <div
                  className={`w-3 h-3 rounded-full ${
                    override.isAvailable ? "bg-amber-400" : "bg-red-400"
                  }`}
                />

                <div>
                  {/* Fecha */}
                  <p className="font-medium text-stone-900 capitalize">
                    {formatDate(override.date)}
                  </p>

                  {/* Detalle */}
                  <p className="text-sm text-stone-500">
                    {override.isAvailable
                      ? `Horario especial: ${override.startTime} — ${override.endTime}`
                      : "Día libre"}
                    {override.reason && ` · ${override.reason}`}
                  </p>
                </div>
              </div>

              {/* Eliminar */}
              <button
                onClick={() => handleDelete(override.id)}
                disabled={deletingId === override.id}
                className="text-sm text-stone-400 hover:text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
              >
                {deletingId === override.id ? "..." : "Eliminar"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}