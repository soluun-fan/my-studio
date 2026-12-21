import "server-only";
import { getDb } from "@/lib/db/getDb";
import { finishGeneration } from "./finishGeneration";
import { insertGeneration } from "./insertGeneration";

/** The generation's row, or null when it could not be written (recording must never stop the garment). */
async function start(userId: string, garment: string) {
  try {
    const db = await getDb();
    return db ? { db, id: await insertGeneration(db, userId, garment) } : null;
  } catch (error) {
    console.error("Could not record generation", error);
    return null;
  }
}

/**
 * Runs `generate` for member `userId` and records the outcome: succeeded, failed (it threw, or returned null: the server was
 * too busy) or abandoned (`signal`: the member left or chose something else first). Returns or throws what `generate` did.
 */
export async function trackGeneration<Result>(userId: string, garment: string, signal: AbortSignal, generate: () => Promise<Result | null>): Promise<Result | null> {
  const row = await start(userId, garment);
  const end = (status: "succeeded" | "failed" | "abandoned", error: string | null = null) =>
    row ? finishGeneration(row.db, row.id, status, error).catch((cause: unknown) => console.error("Could not finish generation", cause)) : undefined;
  try {
    const result = await generate();
    if (signal.aborted) await end("abandoned");
    else if (result === null) await end("failed", "busy");
    else await end("succeeded");
    return result;
  } catch (error) {
    await (signal.aborted ? end("abandoned") : end("failed", error instanceof Error ? error.message : String(error)));
    throw error;
  }
}
