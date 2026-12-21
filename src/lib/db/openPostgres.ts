import "server-only";
import { Pool } from "pg";
import type { Database } from "@/types/database";
import { SCHEMA_SQL } from "./schemaSql";

/** Connects to a hosted Postgres (Neon, Supabase, …) and makes the tables if they are missing. */
export async function openPostgres(connectionString: string): Promise<Database> {
  // Few connections: each serverless instance opens its own pool.
  const pool = new Pool({ connectionString, max: 3, connectionTimeoutMillis: 8_000, idleTimeoutMillis: 20_000 });
  // An idle connection the host closes must not crash the server.
  pool.on("error", (error) => console.error("Database connection lost", error.message));
  try {
    await pool.query(SCHEMA_SQL);
  } catch (error) {
    await pool.end();
    throw error;
  }
  return {
    query: async <Row>(sql: string, params: unknown[] = []) => (await pool.query(sql, params)).rows as Row[],
  };
}
