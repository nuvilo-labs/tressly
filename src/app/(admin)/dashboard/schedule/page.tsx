import { getWeeklySchedule } from "@/lib/actions/schedule";
import { ScheduleEditor } from "./schedule-editor";

export default async function SchedulePage() {
  const schedule = await getWeeklySchedule();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-stone-900">Horario semanal</h1>
        <p className="text-stone-500 text-sm mt-1">
          Configura tus días y horas de trabajo
        </p>
      </div>

      <ScheduleEditor initialSchedule={schedule} />
    </div>
  );
}