import type { Database, UserActivityFilter, UserActivityPage, UserActivityRow } from "@/types/activity";

type Query = { search: string; filter: UserActivityFilter; limit: number; offset: number };

type Row = { id: string; email: string | null; name: string | null; created_at: Date; last_active_at: Date | null; generations: number; succeeded: number; failed: number; total: number };

/**
 * Members newest first, with how many patterns each generated and when they were last active. `search` matches the email,
 * name or id (case ignored); `never_generated` keeps only members with no generation at all.
 */
export async function userActivityOf(db: Database, { search, filter, limit, offset }: Query): Promise<UserActivityPage> {
  const rows = await db.query<Row>(
    `with counts as (
       select user_id, count(*)::int as generations, count(*) filter (where status = 'succeeded')::int as succeeded,
         count(*) filter (where status = 'failed')::int as failed, max(started_at) as last_generation
       from generations group by user_id),
     last_events as (select user_id, max(created_at) as last_event from events group by user_id)
     select u.id, u.email, u.name, u.created_at,
       nullif(greatest(coalesce(u.last_active_at, '-infinity'), coalesce(c.last_generation, '-infinity'), coalesce(e.last_event, '-infinity')), '-infinity') as last_active_at,
       coalesce(c.generations, 0) as generations, coalesce(c.succeeded, 0) as succeeded, coalesce(c.failed, 0) as failed,
       count(*) over ()::int as total
     from app_users u left join counts c on c.user_id = u.id left join last_events e on e.user_id = u.id
     where ($1 = '' or u.email ilike '%' || $1 || '%' or u.name ilike '%' || $1 || '%' or u.id = $1)
       and ($2 = 'all' or c.generations is null)
     order by u.created_at desc limit $3 offset $4`,
    [search.replace(/[%_\\]/g, (char) => `\\${char}`), filter, limit, offset],
  );
  const users: UserActivityRow[] = rows.map((row) => ({
    id: row.id,
    email: row.email,
    name: row.name,
    createdAt: row.created_at,
    lastActiveAt: row.last_active_at,
    generations: row.generations,
    succeeded: row.succeeded,
    failed: row.failed,
  }));
  return { rows: users, total: rows[0]?.total ?? 0 };
}
