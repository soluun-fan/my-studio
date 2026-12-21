import { JOURNEY } from "./journeySettings";
import { sendJourneyEvent } from "./sendJourneyEvent";

/** A photo was chosen and opens as an image: starts a new run, kept in this tab so the studio can finish it after sign-in. */
export function startPhotoRun(): void {
  const runId = crypto.randomUUID();
  try {
    sessionStorage.setItem(JOURNEY.runKey, runId);
  } catch {
    // Storage refused: the upload still counts, the later steps cannot be tied to it.
  }
  void sendJourneyEvent({ name: "image_uploaded", runId });
}
