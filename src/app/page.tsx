import { db } from "@/db";
import { services } from "@/db/schema";

export default async function Home() {
  const allServices = await db.select().from(services);

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold mb-4">💇‍♀️ Pelukitas</h1>
      <h2 className="text-lg mb-2">Servicios disponibles:</h2>
      <ul className="space-y-2">
        {allServices.map((s) => (
          <li key={s.id} className="border p-3 rounded">
            <strong>{s.name}</strong> — {s.durationMin} min — {s.price}€
          </li>
        ))}
      </ul>
    </main>
  );
}
