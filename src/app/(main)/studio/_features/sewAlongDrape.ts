import type { DrapedGarment, DrapeRequest } from "@/types/drape";
import { fetchDrapedGarment } from "./fetchDrapedGarment";

/** Drapes already asked for in this tab, by request: replays, and the view opened after the button was shown, wait for nothing. */
const ASKED = new Map<string, Promise<DrapedGarment>>();

/** Starts (or joins) the drape for this request; the server drapes each request once per tab. */
export function sewAlongDrape(request: DrapeRequest): Promise<DrapedGarment> {
  const key = JSON.stringify(request);
  const held = ASKED.get(key);
  if (held) return held;
  const asked = fetchDrapedGarment(request, new AbortController().signal);
  asked.catch(() => ASKED.delete(key));
  ASKED.set(key, asked);
  return asked;
}
