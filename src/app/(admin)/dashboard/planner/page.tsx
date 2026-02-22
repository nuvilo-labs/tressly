import { getServiceSlots, getActiveServices } from "@/lib/actions/service-slots";
import { PlannerView } from "./planner-view";

export default async function PlannerPage() {
  const slots = await getServiceSlots();
  const services = await getActiveServices();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-stone-900">
          Planificador semanal
        </h1>
        <p className="text-stone-500 text-sm mt-1">
          Organiza tus huecos por servicio — estos son los que podrás ofrecer a tus clientas
        </p>
      </div>

      <PlannerView initialSlots={slots} services={services} />
    </div>
  );
}
