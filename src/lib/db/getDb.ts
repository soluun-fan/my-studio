import "server-only";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import type { Database } from "@/types/activity";

const globalForDb = globalThis as typeof globalThis & { uranDb?: Promise<Database | null> };

async function connect(): Promise<Database | null> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { createPgDatabase } = await import("./createPgDatabase");
    return createPgDatabase(url);
  }
  // A deployment without a database records nothing (the admin page says so) rather than losing it in a temporary folder.
  if (process.env.NODE_ENV === "production") return null;
  const { createPgliteDatabase } = await import("./createPgliteDatabase");
  const folder = path.join(process.cwd(), ".data", "pglite");
  await mkdir(folder, { recursive: true });
  return createPgliteDatabase(folder);
}

/**
 * The database for this server process: Postgres at `DATABASE_URL`, or while developing without one, an embedded Postgres
 * in `.data/pglite`. Null when none is set up in production, or when it cannot be reached (tried again on the next call).
 * Kept on `globalThis` so development reloads reuse one connection.
 */
export async function getDb(): Promise<Database | null> {
  globalForDb.uranDb ??= connect().catch((error: unknown) => {
    console.error("Database unavailable", error);
    globalForDb.uranDb = undefined;
    return null;
  });
  return globalForDb.uranDb;
}
