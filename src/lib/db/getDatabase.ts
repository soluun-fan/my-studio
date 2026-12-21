import "server-only";
import type { Database } from "@/types/database";
import { databaseKind } from "./databaseKind";
import { openPostgres } from "./openPostgres";

const LOCAL_FOLDER = ".data/uran";

/** Kept on `globalThis`, so reloading code while developing does not open the database again. */
const kept = globalThis as typeof globalThis & { uranDatabase?: Promise<Database> };

async function open(): Promise<Database> {
  if (process.env.DATABASE_URL) return openPostgres(process.env.DATABASE_URL);
  const { openLocalDatabase } = await import("./openLocalDatabase");
  return openLocalDatabase(LOCAL_FOLDER);
}

/** The app's database, opened once per server; null when none is connected. A failed opening is tried again next time. */
export async function getDatabase(): Promise<Database | null> {
  if (databaseKind() === "none") return null;
  kept.uranDatabase ??= open().catch((error) => {
    kept.uranDatabase = undefined;
    throw error;
  });
  return kept.uranDatabase;
}
