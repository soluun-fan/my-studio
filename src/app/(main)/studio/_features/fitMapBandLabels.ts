import { FIT_MAP_SCALES } from "@/lib/drape/fitMapScales";
import type { FitMap } from "@/types/garment3d";

/** The six edges of a fit map's five key bands, in the unit the key shows (%, N/m, Pa); the last reads "or more". */
export function fitMapBandLabels(map: FitMap): string[] {
  const { bands } = FIT_MAP_SCALES[map];
  return bands.map((edge, index) => `${Number(edge.toFixed(1))}${index === bands.length - 1 ? "+" : ""}`);
}
