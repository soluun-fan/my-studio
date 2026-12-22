import type { ClothPieceId } from "@/types/freePiece";
import type { DraftedPattern } from "@/types/pattern";
import type { PrintPlan } from "@/types/prints";
import { motifPlacement } from "./motifPlacement";

/** How far (cm) off the centre line a left-chest badge's middle sits, and how much higher than a centred motif. */
const LEFT_CHEST = { offCentre: 9, higher: 1 };

/**
 * Where a badge cut from a photo lies on the pattern (D-79), frame cm of its piece: as a placed motif of its width on the centre
 * line of the front or back (`motifPlacement`), or on the left chest, 9 cm towards the piece's body from its centre line (a
 * half piece cut on the fold has its body on one side only). Null without a piece for it.
 */
export function badgePlacement(pattern: DraftedPattern, badge: NonNullable<PrintPlan["badge"]>): { piece: ClothPieceId; x: number; y: number; width: number; src: string } | null {
  const at = badge.at === "centreBack" ? "centreBack" : "centreFront";
  const place = motifPlacement(pattern, { motif: { khee: "olzii", at, widthCm: badge.widthCm } });
  if (!place) return null;
  if (badge.at !== "leftChest") return { piece: place.piece, x: place.x, y: place.y, width: place.width, src: badge.src };
  const piece = pattern.pieces.find(({ id }) => id === place.piece);
  const middle = piece ? (piece.bounds.minX + piece.bounds.maxX) / 2 : place.x, side = middle >= place.x ? 1 : -1;
  return { piece: place.piece, x: place.x + side * LEFT_CHEST.offCentre, y: place.y - LEFT_CHEST.higher, width: place.width, src: badge.src };
}
