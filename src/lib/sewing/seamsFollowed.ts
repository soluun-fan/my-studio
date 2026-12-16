import type { DraftedPattern } from "@/types/pattern";
import type { SeamEdits, SeamSide } from "@/types/sewing";
import { followOutline } from "./followOutline";

/**
 * Seams sewn by hand carried from one cut of the pattern to the next (C1): when an outline edit adds or removes a point, each
 * side's ends move to the same places on the re-cut outline (`followOutline`). Pieces missing on either side are left as they are.
 */
export function seamsFollowed(seams: SeamEdits, before: DraftedPattern, after: DraftedPattern): SeamEdits {
  const pieceIn = (pattern: DraftedPattern, id: SeamSide["piece"]) => pattern.pieces.find((piece) => piece.id === id);
  const followed = (side: SeamSide): SeamSide => {
    const old = pieceIn(before, side.piece), now = pieceIn(after, side.piece);
    if (!old || !now || old.outline.length === now.outline.length) return side;
    return { ...side, from: followOutline(side.from, old, now), to: followOutline(side.to, old, now) };
  };
  return { ...seams, added: seams.added.map((seam) => ({ ...seam, a: seam.a.map(followed), b: seam.b.map(followed) })) };
}
