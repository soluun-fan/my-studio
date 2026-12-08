import { CM_PER_YARD, FABRIC_WIDTH_CM } from "@/lib/constants";
import type { DraftedPattern, YardageEstimate } from "@/types/pattern";
import { packOnFoldedFabric } from "./packOnFoldedFabric";

const SHRINK_AND_SQUARING = 1.1;
const EXTRA_CM = 10;

/**
 * Lays pieces on fabric folded lengthwise: front and back sit on the fold one after another,
 * the sleeve pair goes beside them if it fits, otherwise below. Adds 10% for shrinkage.
 */
export function estimateYardage(pattern: DraftedPattern): YardageEstimate {
  const hasSleeve = pattern.pieces.some((piece) => piece.id === "sleeve");
  if (!hasSleeve) return toEstimate(packOnFoldedFabric(pattern.pieces) * SHRINK_AND_SQUARING + EXTRA_CM);
  const size = (id: string) => {
    const piece = pattern.pieces.find((p) => p.id === id);
    if (!piece) return { width: 0, height: 0 };
    return { width: piece.bounds.maxX - piece.bounds.minX, height: piece.bounds.maxY - piece.bounds.minY };
  };
  const front = size("front");
  const back = size("back");
  const sleeve = size("sleeve");
  const foldedWidth = FABRIC_WIDTH_CM / 2;

  const bodiceLength = front.height + back.height;
  const spareWidth = foldedWidth - Math.max(front.width, back.width);
  const sleeveFitsBeside = sleeve.width <= spareWidth && sleeve.height <= bodiceLength;
  const sleeveLength = sleeveFitsBeside ? 0 : sleeve.width <= foldedWidth ? sleeve.height : sleeve.height * 2;

  return toEstimate((bodiceLength + sleeveLength) * SHRINK_AND_SQUARING + EXTRA_CM);
}

function toEstimate(lengthCm: number): YardageEstimate {
  return {
    fabricWidthCm: FABRIC_WIDTH_CM,
    lengthCm,
    meters: Math.ceil(lengthCm / 10) / 10,
    yards: Math.ceil((lengthCm / CM_PER_YARD) * 8) / 8,
  };
}
