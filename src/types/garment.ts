import type { ClothPieceId } from "./freePiece";
import type { Point } from "./pattern";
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
  /** Pieces that overlap when worn (a wrap front over its under front) start this many layers out, outer ones higher. */
  /** A belt: laid outside every other piece, whatever their size. */ isOver?: boolean;
  layer?: number;
  /** Hangs from a belt (`piece`, by key) at `along` its length (0 … 1), `beside` other ends there (0, 1 …): a sash's ends (`sashEnds`). */
  hangsFrom?: { piece: string; along: number; beside: number };
  /** The piece lies crosswise on its body part: pattern x runs down it and y round it (a sleeve cut in one with the body). */
  isCrosswise?: true;
  /** Moved by hand in 3D (D9): this much further out from the body (m), and turned this much in its own plane (radians). */
  out?: number; spin?: number;
};

/**
 * Where a panel of an edge part belongs: which closed ring (`ring`, the piece key without its panel), from which share of it to which, and
 * how the ring is cut. `on`: the ring of the part it hangs from (a tier). `hang`: down from a free edge, out over the cloth
 * below a waist, or over the cloth it is sewn on top of (a neckline ruffle folded down).
 */
export type PartPanel = { ring: string; on?: string; from: number; to: number; cut: import("./addedPart").PartCut; hang: "down" | "out" | "over" };

/** One cut piece of cloth. Two sleeves are two pieces of the same pattern piece. */
export type GarmentPiece = {
  key: string;
  pieceId: ClothPieceId;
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
  /** Bends this many times stiffer than its fabric, as if interfaced (CLO's Strengthen); absent is 1. */
  strengthen?: number;
  /** Seam and cut line drawn on the piece when it lies flat (m). */
  lines: { points: Point[]; isCut: boolean }[];
  /** One panel of a generated part sewn along an edge: laid out from the finished seam it is sewn into (`placeParts`), not sewn by threads. */ part?: PartPanel;
  /** Short lines inside the piece another piece is fastened to (a button's place); seams name them `mark:<name>`. */
  marks?: { name: string; points: Point[] }[];
};

/**
 * Two edges sewn together from start to start. When one is longer it is gathered evenly into the other. `isFold`: no seam in the
 * real garment, only where one cut piece was divided to be laid round the body (a shoulder fold, a sleeve cut in one with the
 * body); it is joined the same way but carries no seam allowance. `id` / `kind`: the user seam (C1) this part of it comes from and
 * its type (C3), absent on drafted seams (their id is `draftSeamId`).
 */
export type GarmentSeam = {
  a: [piece: string, edge: string]; b: [piece: string, edge: string]; isFold?: true; fold?: SeamFold;
  id?: string; kind?: import("./sewing").SeamKind;
};

/**
 * How the cloth lies across a seam once sewn (CLO's fold angle and strength): `angle` (radians) as a dart's, positive towards the face,
 * 0 flat; `strength` multiplies the bending stiffness across the seam (the studio's 0–20, as CLO's); `taper` makes it Variable.
 * Without it a seam folds as freely as its fabric.
 */
export type SeamFold = { angle: number; strength: number; taper?: FoldTaper };

/** CLO's Variable fold (2026.1): the end of the seam or line (as drawn or sewn) that carries the full angle; the other end lies flat. */
export type FoldTaper = "start" | "end";

/** A garment as data: what is cut, what is sewn to what, and where each piece starts on the body. */
export type GarmentDesign = {
  pieces: GarmentPiece[];
  seams: GarmentSeam[];
  /** Below this height (world m) trunk cloth belongs between the arms and the body. */
  underarmY: number;
  /** Optional assembly order, with cumulative piece keys. Other garments use the trunk-then-sleeves sequence. */
  sewing?: SewingStage[];
  /** Drawn in by a belt tied over it: round `y` (world m), over `height` (m), to this `share` of its width (`drawnInShare`). */
  drawnIn?: { y: number; height: number; share: number };
  /** Its sleeves fall over the hands (a deel's), so the cloth must meet the fingers too, not just the hand. */
  coversHands?: boolean;
};

/**
 * One step of a garment's assembly (`GarmentDesign.sewing`): the pieces it works on, for `seconds` (simulated). `seams` (indices in
 * `seams`): only these and earlier steps' seams are drawn together; every seam between its pieces when left out. `lines` (piece key,
 * edge name) are sewn along, shown running from start to end; a step that draws no new seam only shows them (a facing or hem, not
 * draped) and moves no cloth.
 */
export type SewingStage = { pieces: string[]; seconds: number; seams?: number[]; lines?: [string, string][] };
