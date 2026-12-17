import type { SeamFold } from "./garment";
import type { ClothPieceId } from "./freePiece";

/**
 * Sewing as the user edits it (plan C1–C5; proposed by lane 2, 2026-12-15, to agree with lane 1 before C starts).
 *
 * A place on a piece's outline: its segment (index into the piece's outline as drafted or edited, `PieceDraft.outline`) and how
 * far along it (0 at the segment's start, 1 at its end, by length). Fractions, not cm, so a seam stays put when the piece is
 * re-drafted to other measurements or a point is moved.
 */
export type OutlineAt = { segment: number; at: number };

/**
 * One side of a seam: a span of one piece's outline from `from` to `to`, walking the outline forwards (its drawing order) unless
 * `isBackwards`. A span may run over several segments (a whole armhole) or part of one (free sewing). `copy`: for a piece cut as a
 * pair, which cut piece it means; absent = both, each sewn to the mirror of the other side when that side is one piece cut on
 * the fold (a sleeve's cap to the left and right armhole of a folded front).
 */
export type SeamSide = { piece: ClothPieceId; from: OutlineAt; to: OutlineAt; isBackwards?: boolean; copy?: "left" | "right" };

/** How the seam is made (CLO's seam types): an ordinary turned seam, a flat (butted) one, or a fold with a set angle and strength. */
export type SeamKind = "turned" | "flat" | "fold";

/**
 * A seam: each of `a` and `b` one or more spans (M:N, C2): the spans of one side are joined end to end and sewn along the other's
 * in proportion to length, so a longer side gathers into a shorter one. `flip` sews `b` the other way round (CLO's twisted seam).
 * `from`: drafted (C5, the draft's own seams, with a stable `id` such as `front.sideLeft~back.sideLeft`) or drawn by the user.
 */
export type Seam = {
  id: string; a: SeamSide[]; b: SeamSide[]; flip?: boolean; kind?: SeamKind; fold?: SeamFold; from: "draft" | "user";
  /** false: not copied onto linked mirrors (B7, `linkedSeams`); absent = copied when every side is on a linked piece. */
  linked?: false;
};

/**
 * What `GarmentSpec.seams` would hold: the user's own seams, and the ids of drafted seams the user deleted or replaced. The drape
 * sews the draft's seams (as listed by the engine, `draftSeams(spec)`) minus `removed`, plus `added`. A drafted seam edited by the
 * user is removed and added again as the user's. Specs without `seams` sew exactly as today.
 */
export type SeamEdits = { added: Seam[]; removed: string[] };

/**
 * A seam's two side lengths (cm) and `a − b` (C4), from `seamLengths`; `id` as `draftSeamId` gives it. `intended`: `a − b` as the
 * draft made it (a band stretched to 85 %, a cap eased in), null for a seam the draft has not; `kind` says which; `off` is how far
 * the seam now is from what was intended (0 for a seam the draft has not), the number a warning colour reads.
 */
export type SeamLength = { id: string; a: number; b: number; difference: number; intended: number | null; kind: SeamFit; off: number };

/** How a seam's sides are meant to meet: the same length, one eased in (up to 5 % longer), stretched (one 5 % or more shorter: a rib band), or gathered. */
export type SeamFit = "matched" | "eased" | "stretched" | "gathered";
