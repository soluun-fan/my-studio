import type { FreePiece } from "@/types/freePiece";
import type { OutlineSegment, PatternPiece } from "@/types/pattern";

/** What a copied piece keeps: its outline as drawn now, its cut, grain and allowance, and its name. */
export type CopiedShape = Pick<FreePiece, "start" | "outline"> & Partial<Pick<FreePiece, "cut" | "grainAngle" | "allowance" | "name">>;

/** Plain lines and curves: a copy has no fold, hem or named seam edges of the draft it came from. */
const plain = (segment: OutlineSegment): OutlineSegment =>
  segment.kind === "line" ? { kind: "line", to: segment.to } : { kind: "cubic", c1: segment.c1, c2: segment.c2, to: segment.to };

/**
 * A piece on the sheet as a drawn piece to paste (CLO's copy): a drawn piece keeps its cut, grain and allowance; a drafted one
 * becomes a drawn piece with its outline as edited (a piece cut on the fold copies the half drawn, cut twice as a pair).
 */
export function copiedShape(piece: PatternPiece, drawn: FreePiece | undefined, name: string): CopiedShape {
  const outline = piece.outline.map(plain);
  if (drawn) return { start: drawn.start, outline: drawn.outline.map(plain), cut: drawn.cut, grainAngle: drawn.grainAngle, allowance: drawn.allowance, name };
  return { start: piece.start, outline, cut: piece.cut === "single" ? "single" : "pair", name };
}
