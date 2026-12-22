import { neon, types } from "@neondatabase/serverless";
import pg from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("Set DATABASE_URL in .env before starting the Postgres API.");
}

// Keep birthdays as YYYY-MM-DD strings in both drivers.
const dateType = 1082;

function connectDatabase() {
  const host = new URL(connectionString).hostname;
  if (host.endsWith(".neon.tech") || host.endsWith(".neon.build")) {
    types.setTypeParser(dateType, (value) => value);
    return neon(connectionString, { fullResults: true });
  }

  pg.types.setTypeParser(dateType, (value) => value);
  const pool = new pg.Pool({ connectionString });
  pool.on("error", () => console.error("Database connection interrupted."));
  return pool;
}

export const database = connectDatabase();
