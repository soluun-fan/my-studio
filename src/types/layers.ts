import type { ClothPieceId } from "./freePiece";

/**
 * A piece's simulation settings in CLO's Property Editor. Contact (plan D3, Layer and Additional Thickness – Collision): its `layer`
 * (0 by default; where two pieces of different layers meet, the higher stays outside the lower) and how much thicker (mm, 0 … 5)
 * it is for meeting other cloth, e.g. a padded or quilted piece. Shrinkage (plan D6, Shrinkage Weft / Warp): the size (%, 80 … 120,
 * 100 by default) its cloth takes across and along the grain, as washed cloth shrinks or a piece is eased in.
 */
export type PieceContact = { layer?: number; thicknessMm?: number; weftPct?: number; warpPct?: number };

/** Contact settings of the pieces that have any; others are layer 0, no extra thickness. */
export type PieceContacts = Partial<Record<ClothPieceId, PieceContact>>;

/** Per particle of the cloth (worn cloth underneath included, as 0): its layer and extra contact thickness (m). */
export type ClothLayers = { layer: Int8Array; extra: Float64Array };
