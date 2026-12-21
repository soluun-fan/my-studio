import type { Database, GenerationStatus } from "@/types/activity";

/** Most of an error message kept with a failed generation (for the admin page; never shown to members). */
const ERROR_CHARS = 200;

/** Ends generation `id` as succeeded, failed (with why) or abandoned. A generation already ended stays as it was. */
export async function finishGeneration(db: Database, id: string, status: Exclude<GenerationStatus, "started">, error: string | null = null): Promise<void> {
  await db.query(`update generations set status = $2, error = $3, finished_at = now() where id = $1 and status = 'started'`, [
    id,
    status,
    error?.slice(0, ERROR_CHARS) ?? null,
  ]);
}
