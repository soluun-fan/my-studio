import { SAVED_DESIGN } from "@/lib/constants";
import { savedFabricsSchema } from "./savedFabricsSchema";
import type { SavedFabrics } from "./savedFabricsSchema";

/** The fabric choices saved in this browser, or null when there are none, they are invalid, or storage is blocked. */
export function readSavedFabrics(): SavedFabrics | null {
  try {
    const raw = window.localStorage.getItem(SAVED_DESIGN.fabricsKey);
    if (!raw) return null;
    const parsed = savedFabricsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
