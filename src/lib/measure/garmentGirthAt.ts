import { planeCrossings } from "@/lib/body/planeCrossings";
import type { DrapedPart } from "@/types/drape";
import type { TapeLoop } from "@/types/tape";
import { tapeLoopOf } from "./tapeLoopOf";

/**
 * The tape round a draped garment at height y (m), as a tape round the wearer would go: round the body pieces, over the
 * hollows, leaving the sleeves out (a chest tape goes under the arms). Null where the garment does not reach.
 */
export function garmentGirthAt(parts: DrapedPart[], y: number): TapeLoop | null {
  const crossings: number[] = [];
  for (const part of parts) {
    if (part.pieceId === "sleeve") continue;
    const found = planeCrossings(Float64Array.from(part.position), part.index, y);
    for (const value of found) crossings.push(value);
  }
  return tapeLoopOf(crossings);
}
