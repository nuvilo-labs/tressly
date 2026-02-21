"use client";

import { useState } from "react";
import {
  saveWeeklySchedule,
  type DaySchedule,
} from "@/lib/actions/schedule";

const DAY_LABELS: Record<string, string> = {
  monday: "Lunes",
  tuesday: "Martes",
  wednesday: "Miércoles",
  thursday: "Jueves",
  friday: "Viernes",
  saturday: "Sábado",
  sunday: "Domingo",
};

export function ScheduleEditor({
  initialSchedule,
}: {
  initialSchedule: DaySchedule[];
}) {
  const [schedule, setSchedule] = useState<DaySchedule[]>(initialSchedule);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    success: boolean;
  } | null>(null);

  // Toggle día activo/inactivo
  function toggleDay(dayIndex: number) {
    setSchedule((prev) =>
      prev.map((day, i) => {
        if (i !== dayIndex) return day;
        const newActive = !day.isActive;
        return {
          ...day,
          isActive: newActive,
          // Si se activa y no tiene bloques, añadir uno por defecto
          blocks:
            newActive && day.blocks.length === 0
              ? [{ startTime: "09:00", endTime: "17:00" }]
              : day.blocks,
        };
      })
    );
  }

  // Actualizar un bloque horario
  function updateBlock(
    dayIndex: number,
    blockIndex: number,
    field: "startTime" | "endTime",
    value: string
  ) {
    setSchedule((prev) =>
      prev.map((day, i) => {
        if (i !== dayIndex) return day;
        return {
          ...day,
          blocks: day.blocks.map((block, j) => {
            if (j !== blockIndex) return block;
            return { ...block, [field]: value };
          }),
        };
      })
    );
  }

  // Añadir bloque a un día
  function addBlock(dayIndex: number) {
    setSchedule((prev) =>
      prev.map((day, i) => {
        if (i !== dayIndex) return day;
        // Intentar poner el nuevo bloque después del último
        const lastBlock = day.blocks[day.blocks.length - 1];
        const newStart = lastBlock ? lastBlock.endTime : "09:00";
        const newEnd =
          newStart === "17:00"
            ? "20:00"
            : newStart >= "14:00"
            ? "20:00"
            : "17:00";
        return {
          ...day,
          blocks: [...day.blocks, { startTime: newStart, endTime: newEnd }],
        };
      })
    );
  }

  // Eliminar bloque de un día
  function removeBlock(dayIndex: number, blockIndex: number) {
    setSchedule((prev) =>
      prev.map((day, i) => {
        if (i !== dayIndex) return day;
        const newBlocks = day.blocks.filter((_, j) => j !== blockIndex);
        return {
          ...day,
          blocks: newBlocks,
          // Si no quedan bloques, desactivar el día
          isActive: newBlocks.length > 0 ? day.isActive : false,
        };
      })
    );
  }

  // Guardar todo
  async function handleSave() {
    setIsSaving(true);
    setMessage(null);
    const result = await saveWeeklySchedule(schedule);
    setMessage({ text: result.message, success: result.success });
    setIsSaving(false);

    if (result.success) {
      setTimeout(() => setMessage(null), 3000);
    }
  }

  // Copiar horario de un día a todos los días laborables
  function copyToWeekdays(sourceDayIndex: number) {
    const sourceDay = schedule[sourceDayIndex];
    setSchedule((prev) =>
      prev.map((day, i) => {
        // Solo copiar a lunes-viernes (índices 0-4)
        if (i > 4 || i === sourceDayIndex) return day;
        return {
          ...day,
          isActive: sourceDay.isActive,
          blocks: sourceDay.blocks.map((b) => ({ ...b, id: undefined })),
        };
      })
    );
  }

  return (
    <div>
      {/* Días */}
      <div className="space-y-3">
        {schedule.map((day, dayIndex) => (
          <div
            key={day.day}
            className={`bg-white rounded-xl border p-5 transition-all ${
              day.isActive
                ? "border-stone-200"
                : "border-stone-100 opacity-60"
            }`}
          >
            <div className="flex items-center justify-between">
              {/* Toggle + nombre del día */}
              <div className="flex items-center gap-4">
                <button
                  onClick={() => toggleDay(dayIndex)}
                  className={`w-12 h-7 rounded-full transition-colors relative ${
                    day.isActive ? "bg-stone-900" : "bg-stone-300"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform ${
                      day.isActive ? "left-[22px]" : "left-0.5"
                    }`}
                  />
                </button>
                <span className="font-medium text-stone-900 w-24">
                  {DAY_LABELS[day.day]}
                </span>
              </div>

              {/* Resumen rápido cuando está activo */}
              {day.isActive && (
                <div className="flex items-center gap-2">
                  {dayIndex < 5 && (
                    <button
                      onClick={() => copyToWeekdays(dayIndex)}
                      className="text-xs text-stone-400 hover:text-stone-600 px-2 py-1 rounded hover:bg-stone-50 transition-colors"
                      title="Copiar este horario a lunes-viernes"
                    >
                      Copiar a L-V
                    </button>
                  )}
                  <button
                    onClick={() => addBlock(dayIndex)}
                    className="text-sm text-stone-500 hover:text-stone-900 px-3 py-1.5 rounded-lg hover:bg-stone-100 transition-colors"
                  >
                    + Bloque
                  </button>
                </div>
              )}
            </div>

            {/* Bloques horarios */}
            {day.isActive && day.blocks.length > 0 && (
              <div className="mt-4 space-y-2 pl-16">
                {day.blocks.map((block, blockIndex) => (
                  <div
                    key={blockIndex}
                    className="flex items-center gap-3"
                  >
                    <input
                      type="time"
                      value={block.startTime}
                      onChange={(e) =>
                        updateBlock(dayIndex, blockIndex, "startTime", e.target.value)
                      }
                      className="px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
                    />
                    <span className="text-stone-400">—</span>
                    <input
                      type="time"
                      value={block.endTime}
                      onChange={(e) =>
                        updateBlock(dayIndex, blockIndex, "endTime", e.target.value)
                      }
                      className="px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent"
                    />
                    {day.blocks.length > 1 && (
                      <button
                        onClick={() => removeBlock(dayIndex, blockIndex)}
                        className="text-stone-400 hover:text-red-500 p-1 transition-colors"
                        title="Eliminar bloque"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Mensaje cuando está inactivo */}
            {!day.isActive && (
              <p className="mt-2 text-sm text-stone-400 pl-16">Cerrado</p>
            )}
          </div>
        ))}
      </div>

      {/* Barra de guardar */}
      <div className="sticky bottom-0 bg-stone-50 border-t border-stone-200 -mx-8 px-8 py-4 mt-6 flex items-center justify-between">
        <div>
          {message && (
            <p
              className={`text-sm ${
                message.success ? "text-green-600" : "text-red-500"
              }`}
            >
              {message.text}
            </p>
          )}
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-stone-900 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-stone-800 transition-colors disabled:opacity-50"
        >
          {isSaving ? "Guardando..." : "Guardar horario"}
        </button>
      </div>
    </div>
  );
}