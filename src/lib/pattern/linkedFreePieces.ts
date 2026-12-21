import type { FreePiece } from "@/types/freePiece";
import { mirroredOutline } from "./mirroredOutline";

/**
 * The drawn pieces with each linked mirror (B7, `FreePiece.mirror`) rebuilt from its source as stored: outline mirrored and placed
 * at `mirror.at`, grain mirrored, cut and allowance the source's. A mirror whose source is gone is left as stored. `draftPattern`
 * mirrors the source again after the 2D edits, so moved, added or bent points follow too.
 */
export function linkedFreePieces(freePieces: readonly FreePiece[]): FreePiece[] {
  return freePieces.map((free) => {
    const source = free.mirror && freePieces.find(({ id }) => id === free.mirror!.of);
    if (!source || !free.mirror) return free;
    const { start, outline } = mirroredOutline(source.start, source.outline, free.mirror.at);
    return { ...free, start, outline, grainAngle: -source.grainAngle, cut: source.cut, allowance: source.allowance };
  });
}
