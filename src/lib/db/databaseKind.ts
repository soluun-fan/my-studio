import "server-only";
import type { DatabaseKind } from "@/types/database";

/** Which database this server uses: the one in `DATABASE_URL`, else a local one while developing, else none. */
export function databaseKind(): DatabaseKind {
  if (process.env.DATABASE_URL) return "postgres";
  return process.env.NODE_ENV === "development" ? "local" : "none";
}
