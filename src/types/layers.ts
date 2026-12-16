import type { ClothPieceId } from "./freePiece";

/**
 * A piece's simulation settings in CLO's Property Editor. Contact (plan D3, Layer and Additional Thickness – Collision): its `layer`
 * (0 by default; where two pieces of different layers meet, the higher stays outside the lower) and how much thicker (mm, 0 … 5)
 * it is for meeting other cloth, e.g. a padded or quilted piece. Shrinkage (plan D6, Shrinkage Weft / Warp): the size (%, 80 … 120,
 * 100 by default) its cloth takes across and along the grain, as washed cloth shrinks or a piece is eased in. `state` (plan D2):
 * `frozen` holds still where it is but others still meet it; `off` (CLO's Deactivate) is not cloth at all while the garment drapes;
 * `solid` (CLO's Solidify) moves and lies on the body as one body, keeping the shape it had when it was made solid. `pressurePa`
 * (plan D7, CLO's Pressure; 0 … 50 Pa) pushes the piece out along its face, as padding does: sewn at its edges, it puffs up.
 */
export type PieceContact = { layer?: number; thicknessMm?: number; weftPct?: number; warpPct?: number; state?: PieceState; pressurePa?: number; elastic?: EdgeElastic[] };
export type PieceState = "frozen" | "off" | "solid";

/** Contact settings of the pieces that have any; others are layer 0, no extra thickness. */
export type PieceContacts = Partial<Record<ClothPieceId, PieceContact>>;

/** Per particle of the cloth (worn cloth underneath included, as 0): its layer and extra contact thickness (m). */
export type ClothLayers = { layer: Int8Array; extra: Float64Array };

/**
 * Elastic or shirring sewn along one edge of a piece (plan D5, CLO's Elastic): the edge (by its name, as seams name it) is drawn in
 * to `ratio` (0.4 … 1) of its cut length, `strength` (0.05 … 1) of the way each substep, so the cloth beside it gathers.
 */
export type EdgeElastic = { edge: string; ratio: number; strength: number };

/** The elastic edges of a drape as particle pairs along each edge, each pulled to `rest` (m) with its `strength`. */
export type ElasticChain = { a: Uint32Array; b: Uint32Array; rest: Float64Array; strength: Float32Array };
