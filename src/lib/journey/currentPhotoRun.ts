import { JOURNEY } from "./journeySettings";

/** The id of this tab's latest chosen photo, or null. */
export function currentPhotoRun(): string | null {
  try {
    return sessionStorage.getItem(JOURNEY.runKey);
  } catch {
    return null;
  }
}
