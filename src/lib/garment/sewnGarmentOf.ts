import type { WornCloth } from "@/types/drape";
import type { MannequinRequest } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";
import { type SewingWatcher, sewOnMannequin } from "./sewOnMannequin";

/** Sewn garments kept ready in this thread: the same one is tried in one fabric after another. */
const REMEMBERED = 3;
const ready = new Map<string, ReturnType<typeof sewOnMannequin>>();

/**
 * The garment sewn on its mannequin, made once and remembered for the next fabric. `watch` only looks on while it is sewn (a server
 * drape's beat: sewing a jacket round a tee's settled cloth takes over 20 s, long enough under load for the worker to be taken for stuck).
 */
export function sewnGarmentOf(spec: GarmentSpec, wearer: MannequinRequest, construction?: "ruffle", worn?: WornCloth, watch?: SewingWatcher): ReturnType<typeof sewOnMannequin> {
  const key = JSON.stringify([spec, wearer, construction, worn?.key]);
  const known = ready.get(key);
  if (known) return known;
  const sewn = sewOnMannequin(spec, wearer, watch, construction, worn);
  for (const oldest of ready.keys()) { if (ready.size < REMEMBERED) break; ready.delete(oldest); }
  ready.set(key, sewn);
  return sewn;
}
