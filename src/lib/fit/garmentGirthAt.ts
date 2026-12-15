import { girthAt } from "@/lib/body/girthAt";
import type { DrapedPart } from "@/types/drape";

/**
 * A tape round the draped garment at height y (m, plan D10): taut round the outside of its trunk pieces, as a tape spans hollows
 * and folds. Sleeves are left out, so a tape at the bust does not take in the arms; 0 where the garment does not reach.
 */
export function garmentGirthAt(parts: DrapedPart[], y: number): number {
  const trunk = parts.filter((part) => part.pieceId !== "sleeve");
  const positions = Float64Array.from(trunk.flatMap((part) => part.position));
  const triangles: number[] = [];
  let first = 0;
  for (const part of trunk) {
    for (const index of part.index) triangles.push(index + first);
    first += part.position.length / 3;
  }
  return girthAt(positions, triangles, y);
}
