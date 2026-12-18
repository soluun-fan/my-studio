import "server-only";
import { Pool } from "pg";
import type { Database } from "@/types/activity";
import { schemaSql } from "./schemaSql";

/**
 * Hosted Postgres (Neon, Supabase, Vercel Postgres…) at `url`, with Uran's tables in place. Encryption follows the URL's
 * `sslmode` (hosted providers give `?sslmode=require`), with the server's certificate checked.
 */
export async function createPgDatabase(url: string): Promise<Database> {
  const pool = new Pool({ connectionString: url, max: 5 });
  await pool.query(schemaSql);
  return {
    async query<Row extends object>(text: string, params: unknown[] = []) {
      const result = await pool.query(text, params);
      return result.rows as Row[];
    },
  };
}
