import type { AdminOverview, Database } from "@/types/activity";

/** Members who did anything (an event or a generation) since `since`. */
const activeSince = (since: string) => `(select count(distinct user_id)::int from (
  select user_id from events where created_at > now() - interval '${since}'
  union all select user_id from generations where started_at > now() - interval '${since}') active)`;

const newSince = (since: string) => `(select count(*)::int from app_users where created_at > now() - interval '${since}')`;

/**
 * The admin's overview, counted from the stored rows. Abandoning members started the journey (uploaded a photo, entered
 * measurements or started a generation) but never had a pattern generated successfully.
 */
export async function overviewOf(db: Database): Promise<AdminOverview> {
  const [row] = await db.query<Record<string, number>>(`select
    (select count(*)::int from app_users) as total_users,
    ${newSince("1 day")} as new_day, ${newSince("7 days")} as new_week, ${newSince("30 days")} as new_month,
    ${activeSince("1 day")} as active_day, ${activeSince("7 days")} as active_week, ${activeSince("30 days")} as active_month,
    (select count(*)::int from generations) as generations,
    (select count(*)::int from generations where status = 'succeeded') as succeeded,
    (select count(*)::int from generations where status = 'failed') as failed,
    (select count(*)::int from generations where status = 'abandoned') as abandoned,
    (select count(*)::int from (
      select user_id from events where kind in ('photo_upload', 'measurements_submit') union select user_id from generations
      except select user_id from generations where status = 'succeeded') starters) as abandoned_users,
    (select count(*)::int from events where kind = 'photo_upload') as photo_uploads,
    (select count(*)::int from events where kind = 'preview_3d') as previews,
    (select count(*)::int from events where kind = 'pattern_download') as downloads`);
  return {
    totalUsers: row.total_users,
    newUsers: { day: row.new_day, week: row.new_week, month: row.new_month },
    activeUsers: { day: row.active_day, week: row.active_week, month: row.active_month },
    generations: { total: row.generations, succeeded: row.succeeded, failed: row.failed, abandoned: row.abandoned },
    abandonedUsers: row.abandoned_users,
    photoUploads: row.photo_uploads,
    previews: row.previews,
    downloads: row.downloads,
  };
}
