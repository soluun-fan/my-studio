import type { AppUser, Database } from "@/types/activity";

/** Copies a member's account details from Clerk; keeps the later of the two last-active times. */
export async function saveUser(db: Database, user: AppUser): Promise<void> {
  await db.query(
    `insert into app_users (id, email, name, created_at, last_active_at, synced_at) values ($1, $2, $3, $4, $5, now())
     on conflict (id) do update set email = excluded.email, name = excluded.name, created_at = excluded.created_at,
       last_active_at = greatest(app_users.last_active_at, excluded.last_active_at), synced_at = now()`,
    [user.id, user.email, user.name, user.createdAt, user.lastActiveAt],
  );
}
