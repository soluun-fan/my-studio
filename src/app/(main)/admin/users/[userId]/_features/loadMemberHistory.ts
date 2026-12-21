import "server-only";
import { getDb } from "@/lib/db/getDb";
import { historyOf } from "@/lib/analytics/historyOf";
import type { AdminAccess, AppUser, HistoryItem } from "@/types/activity";

export type MemberHistory = { status: "no_database" } | { status: "missing" } | { status: "ready"; member: AppUser; history: HistoryItem[] };

/** Most history lines shown. */
const HISTORY_LINES = 200;

type Row = { id: string; email: string | null; name: string | null; created_at: Date; last_active_at: Date | null };

/** One member and their latest activity, read on the server for an administrator (`access`, from `requireAdmin`). */
export async function loadMemberHistory(access: AdminAccess, userId: string): Promise<MemberHistory> {
  void access;
  const db = await getDb();
  if (!db) return { status: "no_database" };
  const [row] = await db.query<Row>(`select id, email, name, created_at, last_active_at from app_users where id = $1`, [userId]);
  if (!row) return { status: "missing" };
  const member: AppUser = { id: row.id, email: row.email, name: row.name, createdAt: row.created_at, lastActiveAt: row.last_active_at };
  return { status: "ready", member, history: await historyOf(db, userId, HISTORY_LINES) };
}
