import type { DrapedPart, WornCloth } from "@/types/drape";
import { joinWornCloth } from "./joinWornCloth";

/**
 * The finished cloth of an outfit's garments (plan D12), as the browser has them (`DrapedGarment.outfit`), for the live cloth to
 * meet: every piece of every garment, its points and triangles. Pieces are not welded at their seams here; they meet there, so
 * cloth over them finds no gap.
 */
export function wornOfParts(layers: DrapedPart[][], key: string): WornCloth | undefined {
  let worn: WornCloth | undefined;
  for (const part of layers.flat()) worn = joinWornCloth(worn, key, part.position, part.index);
  return worn;
}
