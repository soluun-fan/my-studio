import type { CutHalf } from "@/types/cutPiece";
import type { ClothPieceId } from "@/types/freePiece";
import type { OutlineAt, SeamSide } from "@/types/sewing";
import { cutSeamSide } from "./cutSeamSide";

/** A place on a mirrored outline of `count` segments as the same place on its source (and back): segment k is n − 1 − k, run backwards. */
const across = (count: number, { segment, at }: OutlineAt): OutlineAt => ({ segment: count - 1 - segment, at: 1 - at });

/**
 * One seam side on a linked mirror (B7) of a piece that was cut (B9), as sides on the mirrors of its halves (`mirrors`, in the
 * order of `halves`): read on the source (the mirror walks it the other way), moved to the halves as a source side would be
 * (`cutSeamSide`), and read back on each half's mirror. Sides on other pieces stay.
 */
export function cutMirrorSide(side: SeamSide, mirror: ClothPieceId, mirrors: readonly ClothPieceId[], piece: ClothPieceId, halves: readonly CutHalf[], ids: readonly ClothPieceId[], lengths: readonly number[]): SeamSide[] {
  if (side.piece !== mirror) return [side];
  const count = lengths.length;
  const onSource: SeamSide = { ...side, piece, from: across(count, side.from), to: across(count, side.to), isBackwards: !side.isBackwards };
  return cutSeamSide(onSource, piece, halves, ids, lengths).map((moved) => {
    const half = ids.indexOf(moved.piece), parts = halves[half].outline.length;
    return {
      ...(moved.copy && { copy: moved.copy }), piece: mirrors[half], from: across(parts, moved.from), to: across(parts, moved.to),
      ...(side.isBackwards && { isBackwards: true }),
    };
  });
}
