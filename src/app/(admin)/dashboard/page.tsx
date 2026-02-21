import { db } from "@/db";
import { services, appointments, clients } from "@/db/schema";
import { eq, and, gte, lte, count } from "drizzle-orm";

export default async function DashboardPage() {
  // Estadísticas rápidas
  const [serviceCount] = await db
    .select({ count: count() })
    .from(services)
    .where(eq(services.isActive, true));

  const [clientCount] = await db.select({ count: count() }).from(clients);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [todayAppointments] = await db
    .select({ count: count() })
    .from(appointments)
    .where(
      and(
        gte(appointments.startTime, today),
        lte(appointments.startTime, tomorrow)
      )
    );

  const stats = [
    { label: "Servicios activos", value: serviceCount.count, icon: "✂" },
    { label: "Clientas", value: clientCount.count, icon: "♡" },
    { label: "Citas hoy", value: todayAppointments.count, icon: "▦" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-stone-900 mb-8">
        Buenos días ☀️
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-xl border border-stone-200 p-6"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-stone-500 text-sm">{stat.label}</span>
              <span className="text-lg">{stat.icon}</span>
            </div>
            <p className="text-3xl font-semibold text-stone-900">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <h2 className="text-lg font-medium text-stone-700 mb-4">
        Acciones rápidas
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <a
          href="/dashboard/services"
          className="bg-white rounded-xl border border-stone-200 p-5 hover:border-stone-400 transition-colors"
        >
          <p className="font-medium text-stone-900">Gestionar servicios</p>
          <p className="text-stone-500 text-sm mt-1">
            Añadir, editar o desactivar servicios
          </p>
        </a>
        <a
          href="/dashboard/schedule"
          className="bg-white rounded-xl border border-stone-200 p-5 hover:border-stone-400 transition-colors"
        >
          <p className="font-medium text-stone-900">Configurar horario</p>
          <p className="text-stone-500 text-sm mt-1">
            Tu horario semanal y excepciones
          </p>
        </a>
      </div>
    </div>
  );
}