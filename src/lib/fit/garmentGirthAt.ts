import { planeCrossings } from "@/lib/body/planeCrossings";
import type { DrapedPart } from "@/types/drape";
import type { TapeLoop } from "@/types/tape";
import { tapeLoopOf } from "./tapeLoopOf";

/**
 * A tape round the draped garment at height y (m, plan D10): taut round the outside of its trunk pieces, as a tape spans hollows
 * and folds. Sleeves are left out, so a tape at the bust does not take in the arms. The ring (for the 3D tape) and its length (for
 * the ease table); null where the garment does not reach.
 */
export function garmentGirthAt(parts: DrapedPart[], y: number): TapeLoop | null {
  const crossings: number[] = [];
  for (const part of parts) {
    if (part.pieceId === "sleeve") continue;
    for (const value of planeCrossings(Float64Array.from(part.position), part.index, y)) crossings.push(value);
  }
  return tapeLoopOf(crossings);
}
