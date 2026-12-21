import type { Database, HistoryItem } from "@/types/activity";

type Row = { kind: HistoryItem["kind"]; garment: string | null; error: string | null; at: Date };

/** Member `userId`'s latest activity, newest first: their events and generations (with how each ended) together. */
export async function historyOf(db: Database, userId: string, limit: number): Promise<HistoryItem[]> {
  return db.query<Row>(
    `select kind, null as garment, null as error, created_at as at from events where user_id = $1
     union all
     select 'generation_' || status, garment, error, coalesce(finished_at, started_at) from generations where user_id = $1
     order by at desc limit $2`,
    [userId, limit],
  );
}
