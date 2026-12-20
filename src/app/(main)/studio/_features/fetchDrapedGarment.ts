import type { DrapedGarment, DrapeRequest } from "@/types/drape";
import { DrapeTooLongError } from "./DrapeTooLongError";

/** Asks the server for the draped garment. Throws when it could not be draped (`DrapeTooLongError` when it took too long), or when `signal` cancels it. */
export async function fetchDrapedGarment(request: DrapeRequest, signal: AbortSignal): Promise<DrapedGarment> {
  const response = await fetch("/studio/drape", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request), signal });
  if (response.status === 504) throw new DrapeTooLongError();
  if (!response.ok) throw new Error(`Drape request failed (${response.status})`);
  return response.json();
}
