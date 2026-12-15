import { FIT_MAP_SCALES } from "@/lib/drape/fitMapScales";
import type { FitMap, GarmentPart } from "@/types/garment3d";

/**
 * How far along its map's colour scale (0 … 1) each point of a piece is, full at `FIT_MAP_SCALES[map].full` (10% stretch or
 * strain, the fabric's lock-up limit, 100 N/m, 500 Pa). Without measured values the tightness stands in.
 */
export function fitMapShares(part: Pick<GarmentPart, "tightness" | "fit">, map: FitMap): number[] {
  if (!part.fit) return part.tightness;
  const { full } = FIT_MAP_SCALES[map];
  return part.fit[map].map((value) => Math.min(1, Math.max(0, value / full)));
}
