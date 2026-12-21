import { PGlite } from "@electric-sql/pglite";
import type { Database } from "@/types/activity";
import { schemaSql } from "./schemaSql";

/**
 * Embedded Postgres (PGlite): kept in the folder `dataDir` while developing without `DATABASE_URL`, or in memory (no
 * folder) for tests. The same SQL as the hosted database.
 */
export async function createPgliteDatabase(dataDir?: string): Promise<Database> {
  const pglite = new PGlite(dataDir);
  await pglite.exec(schemaSql);
  return {
    async query<Row extends object>(text: string, params: unknown[] = []) {
      const result = await pglite.query<Row>(text, params);
      return result.rows;
    },
  };
}
