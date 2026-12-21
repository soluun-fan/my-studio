import type { DrapedGarment, DrapeRequest } from "@/types/drape";
import { DrapeTooLongError } from "./DrapeTooLongError";

/**
 * Asks the server for the draped garment. Throws when it could not be draped (`DrapeTooLongError` when it took too
 * long), or when `signal` cancels it. A Library card's picture (`purpose` "thumbnail") is not one of the member's pattern
 * generations, so the server does not count it.
 */
export async function fetchDrapedGarment(request: DrapeRequest, signal: AbortSignal, purpose: "garment" | "thumbnail" = "garment"): Promise<DrapedGarment> {
  const headers = { "Content-Type": "application/json", ...(purpose === "thumbnail" ? { "X-Uran-Drape": "thumbnail" } : {}) };
  const response = await fetch("/studio/drape", { method: "POST", headers, body: JSON.stringify(request), signal });
  if (response.status === 504) throw new DrapeTooLongError();
  if (!response.ok) throw new Error(`Drape request failed (${response.status})`);
  return response.json();
}
