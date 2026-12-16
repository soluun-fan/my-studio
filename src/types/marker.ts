import type { ClothPieceId } from "./freePiece";
import type { Point } from "./pattern";

/**
 * How to lay a marker (plan I5): the fabric's usable width (cm, selvedge to selvedge), its shrinkage along the grain and
 * across it (fractions, 0.03 = 3 %: pieces are cut that much bigger so they shrink back to size), whether it has a nap or a
 * one-way print (then no piece is turned end for end), the gap between pieces (cm) and the grid the nesting works on (cm).
 */
export type MarkerOptions = { widthCm: number; shrinkLength?: number; shrinkWidth?: number; hasNap?: boolean; gapCm?: number; cellCm?: number };

/**
 * One piece cut, as laid on the marker: which pattern piece, which copy (a pair's second is the mirror image), whether it
 * is opened out from the fold, turned end for end, and its cut line on the fabric (cm; x along the fabric from its start,
 * y across from the top selvedge; one polygon, or two halves meeting at the fold).
 */
export type MarkerPlacement = { pieceId: ClothPieceId; copy: number; mirrored: boolean; unfolded: boolean; turned: boolean; outline: Point[][] };

/** A laid marker: its length (cm of fabric used), the share of that fabric the pieces cover, and every piece cut. */
/** `isBelowBenchmark`: fabric use under 65 % (ALD p.36, adaptations.md §7): suggest another width or fold. */
export type Marker = { widthCm: number; lengthCm: number; efficiency: number; isBelowBenchmark: boolean; placements: MarkerPlacement[]; unplaced: ClothPieceId[] };
