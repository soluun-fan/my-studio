import "server-only";
import { getDatabase } from "@/lib/db/getDatabase";
import type { JourneyEvent, JourneyPerson } from "@/types/journey";
import { saveJourneyEvent } from "./saveJourneyEvent";

/** Records an event if a database is connected. It never throws: counting must not break what the person is doing. */
export async function recordJourneyEvent(person: JourneyPerson, event: JourneyEvent): Promise<void> {
  const at = new Date();
  try {
    const database = await getDatabase();
    if (database) await saveJourneyEvent(database, person, event, at);
  } catch (error) {
    console.error("Journey event not saved", error instanceof Error ? error.message : "");
  }
}
