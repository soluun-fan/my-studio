import type { PieceFabrics } from "@/types/pieceFabric";
import type { WornCloth } from "@/types/drape";
import type { MannequinRequest } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";
import { sewOnMannequin } from "./sewOnMannequin";

/** Sewn garments kept ready in this thread: the same one is tried in one fabric after another. */
const REMEMBERED = 3;
const ready = new Map<string, ReturnType<typeof sewOnMannequin>>();

/** The garment sewn on its mannequin, made once and remembered for the next fabric. */
export function sewnGarmentOf(spec: GarmentSpec, wearer: MannequinRequest, construction?: "ruffle", worn?: WornCloth, pieceFabrics?: PieceFabrics): ReturnType<typeof sewOnMannequin> {
  const key = JSON.stringify([spec, wearer, construction, worn?.key, pieceFabrics]);
  const known = ready.get(key);
  if (known) return known;
  const sewn = sewOnMannequin(spec, wearer, undefined, construction, worn, pieceFabrics);
  for (const oldest of ready.keys()) { if (ready.size < REMEMBERED) break; ready.delete(oldest); }
  ready.set(key, sewn);
  return sewn;
}
