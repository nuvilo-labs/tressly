"use client";

import { useState } from "react";
import {
  addServiceSlot,
  deleteServiceSlot,
  copyDaySlots,
  type SlotWithService,
} from "@/lib/actions/service-slots";

type DayOfWeek =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

type ServiceOption = {
  id: string;
  name: string;
  durationMin: number;
};

const DAYS: { key: DayOfWeek; label: string; short: string }[] = [
  { key: "monday", label: "Lunes", short: "L" },
  { key: "tuesday", label: "Martes", short: "M" },
  { key: "wednesday", label: "Miércoles", short: "X" },
  { key: "thursday", label: "Jueves", short: "J" },
  { key: "friday", label: "Viernes", short: "V" },
  { key: "saturday", label: "Sábado", short: "S" },
  { key: "sunday", label: "Domingo", short: "D" },
];

// Colores por servicio (se asignan en orden)
const SLOT_COLORS = [
  { bg: "bg-violet-100", border: "border-violet-300", text: "text-violet-800", dot: "bg-violet-500" },
  { bg: "bg-amber-100", border: "border-amber-300", text: "text-amber-800", dot: "bg-amber-500" },
  { bg: "bg-sky-100", border: "border-sky-300", text: "text-sky-800", dot: "bg-sky-500" },
  { bg: "bg-emerald-100", border: "border-emerald-300", text: "text-emerald-800", dot: "bg-emerald-500" },
  { bg: "bg-rose-100", border: "border-rose-300", text: "text-rose-800", dot: "bg-rose-500" },
  { bg: "bg-orange-100", border: "border-orange-300", text: "text-orange-800", dot: "bg-orange-500" },
];

function getColorForService(serviceId: string, serviceIds: string[]) {
  const index = serviceIds.indexOf(serviceId);
  return SLOT_COLORS[index % SLOT_COLORS.length];
}

export function PlannerView({
  initialSlots,
  services,
}: {
  initialSlots: SlotWithService[];
  services: ServiceOption[];
}) {
  const [slots, setSlots] = useState(initialSlots);
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>("monday");
  const [isAdding, setIsAdding] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; success: boolean } | null>(null);

  // IDs únicos de servicios que tienen huecos (para asignar colores)
  const serviceIds = [...new Set(slots.map((s) => s.serviceId))];

  // Slots del día seleccionado
  const daySlots = slots
    .filter((s) => s.dayOfWeek === selectedDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  // Calcular endTime automáticamente basado en servicio
  const [selectedServiceId, setSelectedServiceId] = useState(services[0]?.id || "");
  const [startTime, setStartTime] = useState("09:00");

  const selectedService = services.find((s) => s.id === selectedServiceId);
  const calculatedEndTime = selectedService
    ? calculateEndTime(startTime, selectedService.durationMin)
    : startTime;

  function calculateEndTime(start: string, durationMin: number): string {
    const [h, m] = start.split(":").map(Number);
    const totalMin = h * 60 + m + durationMin;
    const endH = Math.floor(totalMin / 60);
    const endM = totalMin % 60;
    return `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`;
  }

  async function handleAdd(formData: FormData) {
    setIsSaving(true);
    setMessage(null);
    // Sobreescribir endTime con el calculado
    formData.set("endTime", calculatedEndTime);
    formData.set("dayOfWeek", selectedDay);
    const result = await addServiceSlot(formData);
    setMessage({ text: result.message, success: result.success });
    setIsSaving(false);

    if (result.success) {
      setIsAdding(false);
      window.location.reload();
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    const result = await deleteServiceSlot(id);
    if (result.success) {
      setSlots((prev) => prev.filter((s) => s.id !== id));
    }
    setDeletingId(null);
  }

  async function handleCopyToWeekdays() {
    const targetDays: DayOfWeek[] = DAYS
      .filter((d) => d.key !== selectedDay && d.key !== "saturday" && d.key !== "sunday")
      .map((d) => d.key);

    const result = await copyDaySlots(selectedDay, targetDays);
    setMessage({ text: result.message, success: result.success });
    if (result.success) {
      window.location.reload();
    }
  }

  // Contar slots por día para mostrar badges
  function countSlotsForDay(day: DayOfWeek) {
    return slots.filter((s) => s.dayOfWeek === day).length;
  }

  return (
    <div>
      {/* Selector de día */}
      <div className="flex gap-2 mb-6">
        {DAYS.map((day) => {
          const count = countSlotsForDay(day.key);
          const isSelected = selectedDay === day.key;
          return (
            <button
              key={day.key}
              onClick={() => {
                setSelectedDay(day.key);
                setIsAdding(false);
                setMessage(null);
              }}
              className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all relative ${
                isSelected
                  ? "bg-stone-900 text-white"
                  : "bg-white border border-stone-200 text-stone-600 hover:border-stone-400"
              }`}
            >
              <span className="hidden md:inline">{day.label}</span>
              <span className="md:hidden">{day.short}</span>
              {count > 0 && (
                <span
                  className={`absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full text-xs flex items-center justify-center ${
                    isSelected
                      ? "bg-white text-stone-900"
                      : "bg-stone-900 text-white"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Leyenda de servicios */}
      {serviceIds.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-6">
          {serviceIds.map((id) => {
            const color = getColorForService(id, serviceIds);
            const name = slots.find((s) => s.serviceId === id)?.serviceName;
            return (
              <div key={id} className="flex items-center gap-2 text-sm">
                <span className={`w-3 h-3 rounded-full ${color.dot}`} />
                <span className="text-stone-600">{name}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Contenido del día */}
      <div className="bg-white rounded-xl border border-stone-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium text-stone-900">
            {DAYS.find((d) => d.key === selectedDay)?.label}
          </h2>
          <div className="flex gap-2">
            {daySlots.length > 0 && selectedDay !== "saturday" && selectedDay !== "sunday" && (
              <button
                onClick={handleCopyToWeekdays}
                className="text-xs text-stone-400 hover:text-stone-600 px-3 py-1.5 rounded-lg hover:bg-stone-50 transition-colors"
              >
                Copiar a L-V
              </button>
            )}
            {!isAdding && (
              <button
                onClick={() => {
                  setIsAdding(true);
                  setMessage(null);
                }}
                className="text-sm text-stone-900 bg-stone-100 hover:bg-stone-200 px-3 py-1.5 rounded-lg transition-colors font-medium"
              >
                + Hueco
              </button>
            )}
          </div>
        </div>

        {/* Formulario para añadir */}
        {isAdding && (
          <form
            action={handleAdd}
            className="bg-stone-50 rounded-lg p-4 mb-4 space-y-3"
          >
            {/* Servicio */}
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">
                Servicio
              </label>
              <select
                name="serviceId"
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.durationMin} min)
                  </option>
                ))}
              </select>
            </div>

            {/* Hora inicio → fin calculado */}
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Hora inicio
                </label>
                <input
                  type="time"
                  name="startTime"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
                />
              </div>
              <span className="text-stone-400 pb-2">→</span>
              <div className="flex-1">
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Fin (auto)
                </label>
                <div className="w-full px-3 py-2 rounded-lg bg-stone-200 text-sm text-stone-600">
                  {calculatedEndTime}
                </div>
              </div>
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
                className="flex-1 bg-stone-900 text-white py-2 rounded-lg text-sm font-medium hover:bg-stone-800 transition-colors disabled:opacity-50"
              >
                {isSaving ? "Añadiendo..." : "Añadir hueco"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setMessage(null);
                }}
                className="px-4 py-2 rounded-lg text-sm text-stone-600 hover:bg-stone-100 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        {/* Lista de huecos del día */}
        {daySlots.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-stone-400 text-sm">
              No hay huecos configurados para este día
            </p>
            {!isAdding && (
              <button
                onClick={() => setIsAdding(true)}
                className="text-sm text-stone-600 hover:text-stone-900 mt-2 underline"
              >
                Añadir el primero
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {daySlots.map((slot) => {
              const color = getColorForService(slot.serviceId, serviceIds);
              return (
                <div
                  key={slot.id}
                  className={`${color.bg} ${color.border} border rounded-lg p-3 flex items-center justify-between`}
                >
                  <div className="flex items-center gap-3">
                    <div>
                      <span className={`font-medium text-sm ${color.text}`}>
                        {slot.startTime} — {slot.endTime}
                      </span>
                      <span className={`text-sm ${color.text} ml-3 opacity-80`}>
                        {slot.serviceName}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(slot.id)}
                    disabled={deletingId === slot.id}
                    className="text-sm text-stone-400 hover:text-red-500 px-2 py-1 rounded transition-colors disabled:opacity-50"
                  >
                    {deletingId === slot.id ? "..." : "✕"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Mensaje global */}
      {message?.success && (
        <p className="text-green-600 text-sm mt-4">{message.text}</p>
      )}
    </div>
  );
}