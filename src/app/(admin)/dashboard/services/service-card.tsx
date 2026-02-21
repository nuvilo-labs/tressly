"use client";

import { useState } from "react";
import { toggleServiceActive } from "@/lib/actions/services";
import { EditServiceForm } from "./edit-service-form";
import type { Service } from "@/db/schema";

export function ServiceCard({ service }: { service: Service }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  async function handleToggle() {
    setIsToggling(true);
    await toggleServiceActive(service.id, service.isActive);
    setIsToggling(false);
  }

  if (isEditing) {
    return (
      <div className="bg-white rounded-xl border-2 border-stone-900 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium text-stone-900">Editando servicio</h3>
          <button
            onClick={() => setIsEditing(false)}
            className="text-stone-400 hover:text-stone-600 text-sm"
          >
            Cancelar
          </button>
        </div>
        <EditServiceForm
          service={service}
          onDone={() => setIsEditing(false)}
        />
      </div>
    );
  }

  return (
    <div
      className={`bg-white rounded-xl border border-stone-200 p-5 transition-opacity ${
        !service.isActive ? "opacity-50" : ""
      }`}
    >
      <div className="flex items-start justify-between">
        {/* Info */}
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-stone-900">{service.name}</h3>
            {!service.isActive && (
              <span className="text-xs bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full">
                Inactivo
              </span>
            )}
          </div>
          {service.description && (
            <p className="text-stone-500 text-sm mt-1">{service.description}</p>
          )}
          <div className="flex items-center gap-4 mt-3">
            <span className="text-sm text-stone-600">
              ⏱ {service.durationMin} min
            </span>
            <span className="text-sm font-medium text-stone-900">
              {service.price}€
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 ml-4">
          <button
            onClick={() => setIsEditing(true)}
            className="text-sm text-stone-500 hover:text-stone-900 px-3 py-1.5 rounded-lg hover:bg-stone-100 transition-colors"
          >
            Editar
          </button>
          <button
            onClick={handleToggle}
            disabled={isToggling}
            className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${
              service.isActive
                ? "text-red-600 hover:bg-red-50"
                : "text-green-600 hover:bg-green-50"
            }`}
          >
            {isToggling
              ? "..."
              : service.isActive
              ? "Desactivar"
              : "Activar"}
          </button>
        </div>
      </div>
    </div>
  );
}