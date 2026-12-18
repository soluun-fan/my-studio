import type { ActivityKind, Database } from "@/types/activity";
import { touchUser } from "./touchUser";

/** The same thing reported again this soon by the same member counts once (a double click, a re-render). */
const REPEAT_SECONDS = 10;

/**
 * Records that member `userId` did `kind`. A login is kept once per Clerk session (`sessionId`); anything else is kept
 * unless the same member reported the same kind in the last few seconds. True when a row was added.
 */
export async function insertEvent(db: Database, userId: string, kind: ActivityKind, sessionId: string | null = null): Promise<boolean> {
  await touchUser(db, userId);
  if (kind === "login") {
    const rows = await db.query(
      `insert into events (user_id, kind, session_id) values ($1, 'login', $2)
       on conflict (session_id) where kind = 'login' do nothing returning id`,
      [userId, sessionId],
    );
    return rows.length > 0;
  }
  const rows = await db.query(
    `insert into events (user_id, kind, session_id)
     select $1, $2, $3 where not exists (
       select 1 from events where user_id = $1 and kind = $2 and created_at > now() - make_interval(secs => $4))
     returning id`,
    [userId, kind, sessionId, REPEAT_SECONDS],
  );
  return rows.length > 0;
}
