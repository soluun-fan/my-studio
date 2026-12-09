import type { FitMap, GarmentPart } from "@/types/garment3d";

/** What reads as fully coloured on each map: 10% stretch, the fabric's lock-up limit, 500 Pa. The key says the same. */
const FULL: Record<FitMap, number> = { stretch: 0.1, limit: 1, pressure: 500 };

/** How far along its map's colour scale (0 … 1) each point of a piece is. Without measured values the tightness stands in. */
export function fitMapShares(part: Pick<GarmentPart, "tightness" | "fit">, map: FitMap): number[] {
  if (!part.fit) return part.tightness;
  return part.fit[map].map((value) => Math.min(1, Math.max(0, value / FULL[map])));
}
