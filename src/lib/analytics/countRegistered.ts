import type { Database } from "@/types/activity";

/** Members registered since `from` (null: ever). */
export async function countRegistered(db: Database, from: Date | null): Promise<number> {
  const [row] = await db.query<{ people: number }>(
    "select count(*)::int as people from app_users where $1::timestamptz is null or created_at >= $1::timestamptz", [from]);
  return row.people;
}
