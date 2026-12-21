import "server-only";
import { after } from "next/server";
import { z } from "zod";
import type { JourneyEventName } from "@/types/journey";
import { currentPerson } from "./currentPerson";
import { recordJourneyEvent } from "./recordJourneyEvent";

/**
 * Records what the server does with one photo (`?run=<id>`), without holding up the answer. A request without a run (the photo
 * evals) is not a visitor and is not recorded.
 */
export async function photoRunRecorder(request: Request): Promise<(name: JourneyEventName, detail?: string) => void> {
  const run = z.uuid().safeParse(new URL(request.url).searchParams.get("run"));
  if (!run.success) return () => undefined;
  const person = await currentPerson();
  // Written at once; `after` only keeps the server awake until it is done.
  return (name, detail) => after(recordJourneyEvent(person, { name, runId: run.data, detail }));
}
