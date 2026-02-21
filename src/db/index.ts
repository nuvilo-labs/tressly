import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// Crea el cliente SQL de Neon
const sql = neon(process.env.DATABASE_URL!);

// Crea el cliente Drizzle con el schema completo
// Esto te da acceso a la relational API (db.query.appointments.findMany...)
export const db = drizzle(sql, { schema });

// Re-exporta el schema para comodidad
export { schema };