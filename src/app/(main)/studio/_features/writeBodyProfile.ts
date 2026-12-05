import { BODY_PROFILE } from "@/lib/constants";
import type { BodyProfile } from "@/types/pattern";

/** Saves the dialog answers in this browser. Returns false when storage is blocked or full. */
export function writeBodyProfile(profile: BodyProfile): boolean {
  try {
    window.localStorage.setItem(BODY_PROFILE.storageKey, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}
