import type { DrapeRequest } from "@/types/drape";
import { drapeKeyOf } from "./drapeKeyOf";
import { freshVisitRequests } from "./freshVisitRequests";
import { getDrapedGarment } from "./getDrapedGarment";
import { storedDrapes } from "./storedDrapes";

/** How long (ms) a warm drape that gave way to a visitor waits before it is asked again, and how often it is asked at most. */
const AGAIN_MS = 15_000, MOST_TRIES = 6;

let isWarming = false;
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Drapes, one by one and only ahead of visitors (`getDrapedGarment`'s `isAhead`), the garments a fresh visit asks for, so a
 * server just started has them ready; those on disk already are left there. A warm drape stopped for a visitor waits and is asked
 * again; one that fails is skipped. Never throws; once per process. Gives the number draped.
 */
export async function warmDrapes(requests: DrapeRequest[] = freshVisitRequests(), againMs = AGAIN_MS): Promise<number> {
  if (isWarming) return 0;
  isWarming = true;
  let draped = 0;
  for (const request of requests) {
    if (await storedDrapes?.has(drapeKeyOf(request))) continue;
    for (let tries = 1; tries <= MOST_TRIES; tries++) {
      try {
        await getDrapedGarment(request, new AbortController().signal, true);
        draped++;
        break;
      } catch (error) {
        // Only one that gave way is asked again: a garment that cannot be draped is left.
        if (!(error instanceof Error && error.message === "No longer wanted")) break;
        await pause(againMs);
      }
    }
  }
  return draped;
}
