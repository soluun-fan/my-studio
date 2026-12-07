import { SAVED_DESIGN } from "@/lib/constants";
import { savedDesignSchema } from "./savedDesignSchema";
import type { SavedDesign } from "./savedDesignSchema";

/** The design saved in this browser, or null when there is none, it is invalid, or storage is blocked. */
export function readSavedDesign(): SavedDesign | null {
  try {
    const raw = window.localStorage.getItem(SAVED_DESIGN.storageKey);
    if (!raw) return null;
    const parsed = savedDesignSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
