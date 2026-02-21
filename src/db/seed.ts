import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

async function seed() {
  console.log("🌱 Seeding database...");

  // 1. Create the stylist
  const [stylist] = await db.insert(schema.stylists).values({
    name: "Laura García",
    email: "laura@pelukitas.com",
    businessName: "Pelukitas",
    phone: "+34 612 345 678",
  }).returning();

  console.log("✅ Stylist created:", stylist.name);

  // 2. Create services
  const servicesData = [
    { name: "Corte", durationMin: 30, price: "15.00", sortOrder: 1 },
    { name: "Corte + Secado", durationMin: 45, price: "22.00", sortOrder: 2 },
    { name: "Tinte", durationMin: 90, price: "45.00", sortOrder: 3 },
    { name: "Mechas", durationMin: 120, price: "65.00", sortOrder: 4 },
    { name: "Peinado", durationMin: 45, price: "25.00", sortOrder: 5 },
    { name: "Tratamiento Keratina", durationMin: 150, price: "80.00", sortOrder: 6 },
  ];

  const insertedServices = await db.insert(schema.services)
    .values(servicesData)
    .returning();

  console.log(`✅ ${insertedServices.length} services created`);

  // 3. Create weekly schedule
  const weekDays = ["monday", "tuesday", "wednesday", "thursday", "friday"] as const;
  
  const scheduleData = weekDays.flatMap((day) => [
    // Morning: 9:00 - 14:00
    {
      stylistId: stylist.id,
      dayOfWeek: day,
      startTime: "09:00",
      endTime: "14:00",
    },
    // Afternoon: 16:00 - 20:00
    {
      stylistId: stylist.id,
      dayOfWeek: day,
      startTime: "16:00",
      endTime: "20:00",
    },
  ]);

  // Saturday morning only
  scheduleData.push({
    stylistId: stylist.id,
    dayOfWeek: "saturday",
    startTime: "09:00",
    endTime: "14:00",
  });

  await db.insert(schema.weeklySchedule).values(scheduleData);
  console.log("✅ Weekly schedule created");

  // 4. Create some sample clients
  const clientsData = [
    { name: "Ana López", phone: "+34 600 111 111" },
    { name: "Carmen Ruiz", phone: "+34 600 222 222" },
    { name: "Sofía Martín", phone: "+34 600 333 333" },
  ];

  await db.insert(schema.clients).values(clientsData);
  console.log("✅ Sample clients created");

  console.log("\n🎉 Seed completed!");
}

seed().catch(console.error);