import { BODY_PROFILE } from "@/lib/constants";
import type { BodyProfile } from "@/types/pattern";
import { bodyProfileSchema } from "./bodyProfileSchema";

/** The saved dialog answers, or null on a first visit, an invalid save or blocked storage. */
export function readBodyProfile(): BodyProfile | null {
  try {
    const raw = window.localStorage.getItem(BODY_PROFILE.storageKey);
    if (!raw) return null;
    const parsed = bodyProfileSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
