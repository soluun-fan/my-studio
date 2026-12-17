import type { FreePieceId } from "./freePiece";
import type { GarmentSpec, OutlineSegment, Point } from "./pattern";

/** CLO's Cut (two separate pieces) and Cut & Sew (the same two pieces, sewn back along the cut) (B9). */
export type CutMode = "cut" | "cutAndSew";

/** Why a cut was refused, for the UI to say in words (both languages). */
export type CutRefusal =
  | "bad-request" | "no-such-line" | "linked-mirror" | "not-a-cut-line" | "closed-shape" | "not-a-drawn-piece" | "end-off-edge"
  | "ends-together" | "leaves-piece" | "half-too-small" | "too-many-pieces";

/**
 * What a cut did: the spec with the drawn piece replaced by its two halves (the larger keeps the piece's id), and the seam sewn
 * along the cut (Cut & Sew; null for a plain Cut). Or why it was refused, the spec left as it was.
 */
export type CutResult =
  | { isCut: true; spec: GarmentSpec; halves: [FreePieceId, FreePieceId]; seam: string | null }
  | { isCut: false; reason: CutRefusal };

/** A run along one outline segment, from one share of its length to another (0–1). */
export type OutlineRun = { segment: number; from: number; to: number };

/**
 * One half of a cut piece (cm, the piece's own frame): its closed outline, which starts where the cut meets the outline, then
 * follows the old outline (each segment's `parts` entry says which run of which old segment it is) and comes back along the cut
 * (`parts` entry null), from `cutFrom` to the end.
 */
export type CutHalf = { start: Point; outline: OutlineSegment[]; parts: (OutlineRun | null)[]; cutFrom: number };
