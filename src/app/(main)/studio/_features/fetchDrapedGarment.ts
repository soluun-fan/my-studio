import type { DrapedGarment, DrapeRequest } from "@/types/drape";
import { DrapeTooLongError } from "./DrapeTooLongError";
import { drapeKeyOf } from "./drapeKeyOf";
import { recentDrapes } from "./recentDrapes";

/** The server is still letting go of this visitor's last garments (several quick edits, another tab): ask again this soon (ms), this often. */
const ASK_AGAIN = 2_000, MOST_ASKS = 60;
/** A longer `Retry-After` (s) is the hour's budget used up: asking again would not help. */
const SHORT_WAIT = 10;

const pause = (ms: number, signal: AbortSignal) => new Promise<void>((resolve, reject) => {
  const stop = () => { clearTimeout(timer); reject(signal.reason); };
  const timer = setTimeout(() => { signal.removeEventListener("abort", stop); resolve(); }, ms);
  if (signal.aborted) stop();
  else signal.addEventListener("abort", stop, { once: true });
});

/**
 * Asks the server for the draped garment, waiting its turn while the server is still busy with this visitor's last ones. Throws
 * when it could not be draped (`DrapeTooLongError` when it took too long), or when `signal` cancels it. A Library card's picture
 * (`purpose` "thumbnail") is not one of the member's pattern generations, so the server does not count it. A garment fetched
 * lately is parsed again from what the server sent (`recentDrapes`), without asking; failures are never kept.
 */
export async function fetchDrapedGarment(request: DrapeRequest, signal: AbortSignal, purpose: "garment" | "thumbnail" = "garment"): Promise<DrapedGarment> {
  const headers = { "Content-Type": "application/json", ...(purpose === "thumbnail" ? { "X-Uran-Drape": "thumbnail" } : {}) };
  const key = drapeKeyOf(request);
  const known = recentDrapes.get(key);
  if (known !== undefined) return JSON.parse(known);
  const body = JSON.stringify(request);
  for (let ask = 1; ; ask++) {
    const response = await fetch("/studio/drape", { method: "POST", headers, body, signal });
    if (response.ok) {
      const text = await response.text();
      const garment: DrapedGarment = JSON.parse(text);
      recentDrapes.set(key, text);
      return garment;
    }
    if (response.status === 504) throw new DrapeTooLongError();
    const isBusy = response.status === 429 && Number(response.headers.get("Retry-After") ?? Infinity) <= SHORT_WAIT;
    if (!isBusy || ask >= MOST_ASKS) throw new Error(`Drape request failed (${response.status})`);
    await pause(ASK_AGAIN, signal);
  }
}
