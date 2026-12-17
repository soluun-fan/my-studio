import type { FreePiece } from "@/types/freePiece";
import type { GarmentDesign, GarmentPiece } from "@/types/garment";
import type { InternalLine } from "@/types/internalLines";
import type { DraftedPattern } from "@/types/pattern";
import { foldLinePoints, type PieceFrame } from "./foldLinePoints";

/** How the piece `piece` (a cut piece of pattern piece `pieceId`) lies in its pattern piece's frame, or null if the pattern has none. */
function frameOf(piece: GarmentPiece, pattern: DraftedPattern, freePieces: readonly FreePiece[]): PieceFrame | null {
  const drafted = pattern.pieces.find(({ id }) => id === piece.pieceId);
  if (!drafted) return null;
  const free = freePieces.find(({ id }) => id === piece.pieceId);
  if (free) return { start: drafted.start, grainAngle: free.grainAngle, mirrors: [piece.key.endsWith("-pair") ? -1 : 1] };
  return { start: drafted.start, grainAngle: 0, mirrors: drafted.cut === "fold" ? [1, -1] : [1] };
}

/**
 * The internal lines used as folds (B4 `use: "fold"`, D4) as pressed creases of the cut pieces: each piece cut from a line's pattern
 * piece gets a fold per copy of the line on it, at the line's angle (with its taper) and strength times the cloth's bending.
 * A design without fold lines is returned as it is, so every other drape is unchanged.
 */
export function withLineFolds(design: GarmentDesign, lines: readonly InternalLine[] | undefined, pattern: DraftedPattern, freePieces: readonly FreePiece[] = []): GarmentDesign {
  const folding = lines?.filter((line) => line.use === "fold" && line.fold) ?? [];
  if (!folding.length) return design;
  const pieces = design.pieces.map((piece) => {
    const own = folding.filter((line) => line.piece === piece.pieceId);
    const frame = own.length ? frameOf(piece, pattern, freePieces) : null;
    if (!frame) return piece;
    const folds = own.flatMap((line) => foldLinePoints(line, piece, frame).map((points, copy) => ({
      name: `${line.id}:${copy}`, points, angle: line.fold!.angle, strength: line.fold!.strength, taper: line.fold!.taper,
    })));
    return folds.length ? { ...piece, folds: [...(piece.folds ?? []), ...folds] } : piece;
  });
  return { ...design, pieces };
}
