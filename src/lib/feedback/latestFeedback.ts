import type { Database } from "@/types/activity";
import type { FeedbackMessage } from "@/types/feedback";

/** The newest messages from the home page, newest first. */
export async function latestFeedback(database: Database, limit = 50): Promise<FeedbackMessage[]> {
  const rows = await database.query<{ id: string | number; message: string; contact: string | null; created_at: string | Date }>(
    "select id, message, contact, created_at from feedback order by created_at desc, id desc limit $1",
    [limit],
  );
  return rows.map((row) => ({ id: String(row.id), message: row.message, contact: row.contact, createdAt: new Date(row.created_at) }));
}
