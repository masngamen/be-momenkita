import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const getDatabaseUrl = () => {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const user = process.env.DB_USER || "postgres";
  const password = process.env.DB_PASSWORD || "postgres";
  const host = process.env.DB_HOST || "localhost";
  const port = process.env.DB_PORT || "5432";
  const name = process.env.DB_NAME || "momenkita";
  return `postgresql://${user}:${password}@${host}:${port}/${name}?sslmode=disable`;
};

const connectionString = getDatabaseUrl();

// For pool connections
const client = postgres(connectionString, {
  max: 10,
});

export const db = drizzle(client, { schema });
export type Database = typeof db;
export * from "./schema";
