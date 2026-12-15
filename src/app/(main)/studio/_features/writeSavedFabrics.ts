import { SAVED_DESIGN } from "@/lib/constants";
import type { SavedFabrics } from "./savedFabricsSchema";

/** Saves the fabric choices in this browser. Returns false when storage is blocked or full (private mode, quota). */
export function writeSavedFabrics(fabrics: SavedFabrics): boolean {
  try {
    window.localStorage.setItem(SAVED_DESIGN.fabricsKey, JSON.stringify(fabrics));
    return true;
  } catch {
    return false;
  }
}
