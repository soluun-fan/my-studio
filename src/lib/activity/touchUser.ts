import type { Database } from "@/types/activity";

/**
 * Makes sure member `userId` has a row (activity rows point at it) and marks them active now. A row made here is filled in
 * from Clerk (email, name, real sign-up date) at the next login or the next time an administrator opens the dashboard.
 */
export async function touchUser(db: Database, userId: string): Promise<void> {
  await db.query(
    `insert into app_users (id, last_active_at) values ($1, now())
     on conflict (id) do update set last_active_at = now()`,
    [userId],
  );
}
