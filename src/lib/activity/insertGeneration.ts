import type { Database } from "@/types/activity";
import { touchUser } from "./touchUser";

/** Starts a generation of `garment` for member `userId`; returns its id, to finish it with `finishGeneration`. */
export async function insertGeneration(db: Database, userId: string, garment: string): Promise<string> {
  await touchUser(db, userId);
  const [row] = await db.query<{ id: string }>(`insert into generations (user_id, garment, status) values ($1, $2, 'started') returning id`, [userId, garment]);
  return row.id;
}
