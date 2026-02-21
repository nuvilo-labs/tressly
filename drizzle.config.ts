import { defineConfig } from "drizzle-kit";

export default defineConfig({
  // Apunta a la carpeta de schemas — recoge todos los .ts
  schema: "./src/db/schema/index.ts",
  
  // Donde se guardan las migraciones SQL generadas
  out: "./drizzle",
  
  // Dialecto de la DB
  dialect: "postgresql",
  
  // URL de la DB (para push/migrate/studio)
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});