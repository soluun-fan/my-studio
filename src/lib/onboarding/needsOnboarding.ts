import "server-only";
import { getDb } from "@/lib/db/getDb";

/** Whether this member has yet to answer both questions. When the database does not answer, nobody is asked. */
export async function needsOnboarding(memberKey: string): Promise<boolean> {
  try {
    const database = await getDb();
    if (!database) return false;
    const rows = await database.query("select 1 from member_onboarding where member_key = $1 and role is not null and source is not null", [memberKey]);
    return rows.length === 0;
  } catch {
    return false;
  }
}
