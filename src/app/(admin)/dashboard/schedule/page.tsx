import { getWeeklySchedule } from "@/lib/actions/schedule";
import { getUpcomingOverrides } from "@/lib/actions/overrides";
import { ScheduleEditor } from './schedule-editor';
import { OverridesManager } from "./overrides-manager";

export default async function SchedulePage() {
  const schedule = await getWeeklySchedule();
  const overrides = await getUpcomingOverrides();

  return (
    <div className="space-y-12">
      {/* Sección 1: Horario semanal */}
      <section>
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-stone-900">
            Horario semanal
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            Tu horario base que se repite cada semana
          </p>
        </div>
        <ScheduleEditor initialSchedule={schedule} />
      </section>

      {/* Separador */}
      <hr className="border-stone-200" />

      {/* Sección 2: Excepciones */}
      <section>
        <OverridesManager initialOverrides={overrides} />
      </section>
    </div>
  );
}