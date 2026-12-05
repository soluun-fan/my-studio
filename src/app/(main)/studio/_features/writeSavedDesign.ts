import { SAVED_DESIGN } from "@/lib/constants";
import type { SavedDesign } from "./savedDesignSchema";

/** Saves the design in this browser. Returns false when storage is blocked or full (private mode, quota). */
export function writeSavedDesign(design: SavedDesign): boolean {
  try {
    window.localStorage.setItem(SAVED_DESIGN.storageKey, JSON.stringify(design));
    return true;
  } catch {
    return false;
  }
}
