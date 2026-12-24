import type { z } from "zod";
import type { Database } from "@/types/activity";
import type { feedbackSchema } from "./feedbackSchema";

/** Keeps one message from the home page; an empty contact is stored as none. */
export async function saveFeedback(database: Database, { message, contact }: z.infer<typeof feedbackSchema>): Promise<void> {
  await database.query("insert into feedback (message, contact) values ($1, $2)", [message, contact || null]);
}
