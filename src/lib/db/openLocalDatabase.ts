import "server-only";
import { mkdir } from "node:fs/promises";
import type { Database } from "@/types/database";
import { SCHEMA_SQL } from "./schemaSql";

/** A real Postgres (PGlite) kept in a folder, for developing without a hosted database. No folder: in memory, for tests. */
export async function openLocalDatabase(folder?: string): Promise<Database> {
  const { PGlite } = await import("@electric-sql/pglite");
  if (folder) await mkdir(folder, { recursive: true });
  const local = await PGlite.create(folder);
  await local.exec(SCHEMA_SQL);
  return { query: async <Row>(sql: string, params: unknown[] = []) => (await local.query<Row>(sql, params)).rows };
}
