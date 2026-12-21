import type { ClothPieceId } from "./freePiece";
import type { Point } from "./pattern";

/**
 * A piece's simulation settings in CLO's Property Editor. Contact (plan D3, Layer and Additional Thickness – Collision): its `layer`
 * (0 by default; where two pieces of different layers meet, the higher stays outside the lower) and how much thicker (mm, 0 … 5)
 * it is for meeting other cloth, e.g. a padded or quilted piece. Shrinkage (plan D6, Shrinkage Weft / Warp): the size (%, 80 … 120,
 * 100 by default) its cloth takes across and along the grain, as washed cloth shrinks or a piece is eased in. `state` (plan D2):
 * `frozen` holds still where it is but others still meet it; `off` (CLO's Deactivate) is not cloth at all while the garment drapes;
 * `solid` (CLO's Solidify) moves and lies on the body as one body, keeping the shape it had when it was made solid. `pressurePa`
 * (plan D7, CLO's Pressure; 0 … 50 Pa) pushes the piece out along its face, as padding does: sewn at its edges, it puffs up.
 */
export type PieceContact = { layer?: number; thicknessMm?: number; weftPct?: number; warpPct?: number; state?: PieceState; pressurePa?: number; /** CLO's Strengthen (D2): bends this many times harder (1 … 20), as if interfaced. */ strengthen?: number; elastic?: EdgeElastic[]; tacks?: Tack[]; /** Pieces it is glued to (D7, CLO's Glue): bonded flat wherever they lie together once sewn. */ glue?: ClothPieceId[]; /** Steamed spots (D7, CLO's Steam). */ steam?: SteamSpot[]; /** Holds on to the cloth worn under it by friction (D-63: a soft sash at the waist). */ grip?: true };
/**
 * A spot steamed on a piece (plan D7, CLO's Steam brush): within `radius` (cm) of `at` (cm in the piece's 2D frame, as tacks) its cloth
 * takes `percent` (80 … 120) of its size, fully out to `hardness` (0 … 1) of the radius and fading to none at its edge. 3D only: the
 * pattern is not changed. Several spots on one triangle multiply.
 */
export type SteamSpot = { at: Point; radius: number; percent: number; hardness: number };
export type PieceState = "frozen" | "off" | "solid";

/** Contact settings of the pieces that have any; others are layer 0, no extra thickness. */
export type PieceContacts = Partial<Record<ClothPieceId, PieceContact>>;

/** Per particle of the cloth (worn cloth underneath included, as 0): its layer and extra contact thickness (m). */
export type ClothLayers = { layer: Int8Array; extra: Float64Array; /** 1 where the cloth grips the cloth worn under it (D-63); absent: nowhere. */ grips?: Uint8Array };

/**
 * Elastic or shirring sewn along one edge of a piece (plan D5, CLO's Elastic): the edge (by its name, as seams name it) is drawn in
 * to `ratio` (0.4 … 1) of its cut length, `strength` (0.05 … 1) of the way each substep, so the cloth beside it gathers.
 */
export type EdgeElastic = { edge: string; ratio: number; strength: number };

/** The elastic edges of a drape as particle pairs along each edge, each pulled to `rest` (m) with its `strength`. */
export type ElasticChain = { a: Uint32Array; b: Uint32Array; rest: Float64Array; strength: Float32Array };

/**
 * A tack (plan D8, CLO's Tack and Pin): a point of the piece (`at`, cm in the piece's flat frame, as its edges are drawn) held, by
 * `strength` (0.05 … 1, 1 = fast) of the way each substep, to a point of another piece (cloth to cloth; of a piece cut twice, the
 * nearer cut), to the avatar (it stays where it lies once the garment is sewn), or to a fixed place (world m: a pin kept after Stop).
 * On a piece cut twice it holds both cuts.
 */
export type Tack = { at: Point; /** On a piece cut twice, the cut (`DrapedPart.key`, e.g. sleeveLeft); else both. */ cut?: string; to: { piece: ClothPieceId; at: Point; /** The cut held to; else the nearer. */ cut?: string } | { avatar: true } | { world: [number, number, number] }; strength: number };

/** Tacks as the solver holds them: particle `a`, to particle `b` (cloth) or to `target` (avatar, world; `b` −1), with its strength. */
export type TackChain = {
  a: Uint32Array; b: Int32Array; target: Float64Array; isAvatar: Uint8Array; isSet: Uint8Array; strength: Float32Array;
  /** Glued pieces (D7) as particle sets, bonded from sewing on: a point that comes near the other set is tacked to it; last looked (s). */
  glue?: [Uint32Array, Uint32Array][]; gluedAt?: number;
};
