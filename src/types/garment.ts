import type { PieceId, Point } from "./pattern";
import type { BandStay, GarmentDart, GarmentFold } from "./construction";

/** One side of a flat piece (m, pattern coordinates, y down), in the direction it is sewn. */
export type PieceEdge = { name: string; points: Point[]; /** The outline walks this edge backwards. */ isBackwards?: boolean };

/** What a piece starts round, like CLO's arrangement shells: one shell round the whole trunk, a ring just round the body at the piece's own height, or an arm. */
export type BodyPart = "trunk" | "ring" | "armLeft" | "armRight";

/**
 * Where a flat piece starts: wrapped, without stretching, round a body part. The pattern point `at` sits on the line at
 * `turn` radians from that part's front (a sleeve's outside), at height `y` (world m; for an arm: m along it from the shoulder).
 */
export type Placement = {
  round: BodyPart;
  turn: number;
  at: Point;
  y: number;
  /** 1 when pattern x runs towards the body's left (+x) in front, −1 the other way. */
  across: 1 | -1;
  /** Pieces that overlap when worn (a deel's outer front over its inner front) start this many layers out, outer ones higher. */
  layer?: number;
  /** The piece lies crosswise on its body part: pattern x runs down it and y round it (a deel's sleeve, cut in one with the body). */
  isCrosswise?: true;
};

/** One cut piece of cloth. Two sleeves are two pieces of the same pattern piece. */
export type GarmentPiece = {
  key: string;
  pieceId: PieceId;
  edges: PieceEdge[];
  placement: Placement;
  finish: "fabric" | "band";
  /** Edges with a turned-up hem. */
  hems: string[];
  /** Length (m) an elastic or rib holds the piece to along x; its own width when absent. */
  elasticLength?: number;
  /** Internal stitch lines; the cloth between them folds into the dart intake. */
  darts?: GarmentDart[];
  folds?: GarmentFold[];
  /** A nonelastic stay, independent of the fabric chosen for the rest of the garment. */
  stay?: BandStay;
  /** Seam and cut line drawn on the piece when it lies flat (m). */
  lines: { points: Point[]; isCut: boolean }[];
  /** Short lines inside the piece another piece is fastened to (a button's place); seams name them `mark:<name>`. */
  marks?: { name: string; points: Point[] }[];
};

/**
 * Two edges sewn together from start to start. When one is longer it is gathered evenly into the other. `isFold`: no seam in the
 * real garment, only where one cut piece was divided to be laid round the body (a shoulder fold, a sleeve cut in one with the
 * body); it is joined the same way but carries no seam allowance.
 */
export type GarmentSeam = { a: [piece: string, edge: string]; b: [piece: string, edge: string]; isFold?: true };

/** A garment as data: what is cut, what is sewn to what, and where each piece starts on the body. */
export type GarmentDesign = {
  pieces: GarmentPiece[];
  seams: GarmentSeam[];
  /** Below this height (world m) trunk cloth belongs between the arms and the body. */
  underarmY: number;
  /** Its sleeves fall over the hands (a deel's), so the cloth must meet the fingers too, not just the hand. */
  coversHands?: boolean;
  /** Optional assembly order, with cumulative piece keys. Other garments use the trunk-then-sleeves sequence. */
  sewing?: { pieces: string[]; seconds: number }[];
};
