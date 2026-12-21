import "server-only";
import { getDb } from "@/lib/db/getDb";
import type { ActivityKind } from "@/types/activity";
import { insertEvent } from "./insertEvent";

/**
 * Records that member `userId` did `kind`, for the admin's analytics. Never fails the member's request: without a database,
 * or when it errs, nothing is recorded and the error is logged.
 */
export async function recordActivity(userId: string, kind: ActivityKind, sessionId: string | null = null): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) return false;
    return await insertEvent(db, userId, kind, sessionId);
  } catch (error) {
    console.error("Could not record activity", kind, error);
    return false;
  }
}
