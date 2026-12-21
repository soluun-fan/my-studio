import "server-only";
import { currentUser } from "@clerk/nextjs/server";
import { getDb } from "@/lib/db/getDb";
import { signedInUserId } from "@/lib/auth/signedInUserId";
import { appUserOf } from "./appUserOf";
import { insertEvent } from "./insertEvent";
import { saveUser } from "./saveUser";

/**
 * Called as a signed-in member opens a product page: the first time in each Clerk session it copies their account details
 * from Clerk and records a login. Later visits in the same session cost one small query. Never fails the page.
 */
export async function recordLogin(): Promise<void> {
  const { userId, sessionId } = await signedInUserId();
  if (!userId || !sessionId) return;
  try {
    const db = await getDb();
    if (!db) return;
    const seen = await db.query(`select 1 from events where kind = 'login' and session_id = $1`, [sessionId]);
    if (seen.length > 0) return;
    const user = await currentUser();
    if (user) await saveUser(db, appUserOf(user));
    await insertEvent(db, userId, "login", sessionId);
  } catch (error) {
    console.error("Could not record login", error);
  }
}
