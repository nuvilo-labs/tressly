import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// Create the Neon SQL client
const sql = neon(process.env.DATABASE_URL!);

// Create the Drizzle client with the full schema
// This gives you access to the relational API (db.query.appointments.findMany...)
export const db = drizzle(sql, { schema });

// Re-export the schema for convenience
export { schema };