/**
 * How the cut line turns a corner of the seam line (plan B6): `mitred` where the two allowance lines meet (as always),
 * `squared` with the next edge's allowance cut square to its seam, `turnedBack` with the allowance beyond a fold edge (a hem)
 * mirrored across it, so the turned-up allowance lies exactly on the seam allowance beside it.
 */
export type CornerStyle = "mitred" | "squared" | "turnedBack";

/** One edge's seam allowance (cm) and the style of the corner at its end, where it meets the next edge. */
export type EdgeAllowance = { width: number; corner?: CornerStyle };

/** A piece's allowances set by hand, by segment index in its outline; an edge not listed keeps the garment's allowance. */
export type PieceAllowances = Record<number, EdgeAllowance>;

/**
 * Allowances set by hand on the garment (`GarmentSpec.allowances`): per piece, keyed by the drafted segment's key (the name of
 * the point it starts at, as outline edits key segments), so they hold when the piece is re-drafted or points are added on it.
 * A segment split by added points gives every part its width; the corner style applies where the last part ends.
 */
export type GarmentAllowances = Partial<Record<import("./freePiece").ClothPieceId, Record<string, EdgeAllowance>>>;
