import { db } from "@/db";
import { services } from "@/db/schema";
import { asc, desc } from "drizzle-orm";
import { ServiceCard } from "./service-card";
import { ServiceForm } from "./service-form";

export default async function ServicesPage() {
  const allServices = await db
    .select()
    .from(services)
    .orderBy(desc(services.isActive), asc(services.sortOrder), asc(services.createdAt));

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">Servicios</h1>
          <p className="text-stone-500 text-sm mt-1">
            Gestiona los servicios que ofreces
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Lista de servicios */}
        <div className="lg:col-span-2 space-y-3">
          {allServices.length === 0 ? (
            <div className="bg-white rounded-xl border border-stone-200 p-8 text-center">
              <p className="text-stone-400 text-lg mb-2">✂</p>
              <p className="text-stone-500">No hay servicios todavía</p>
              <p className="text-stone-400 text-sm mt-1">
                Crea tu primer servicio con el formulario →
              </p>
            </div>
          ) : (
            allServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))
          )}
        </div>

        {/* Formulario para crear nuevo servicio */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-stone-200 p-6 sticky top-8">
            <h2 className="text-lg font-medium text-stone-900 mb-4">
              Nuevo servicio
            </h2>
            <ServiceForm />
          </div>
        </div>
      </div>
    </div>
  );
}