import type { AddedPartId, BindingPart, EdgePart, KnotPart, PartEdge, PartLook, PatchLook, PatchPart, TrimEdge } from "./addedPart";
import type { ClothPieceId } from "./freePiece";

/** One ready-made part: the edges it looks good on, best first (a patch goes on the front), and the numbers it starts with. */
export type PartRecipe =
  | { id: PartLook; kind: "edge"; edges: readonly PartEdge[]; shape: Pick<EdgePart, "depth" | "gather" | "flare"> }
  | { id: PartLook; kind: "patch"; shape: Pick<PatchPart, "at" | "width" | "depth">; look?: PatchLook }
  /** D-73: a binding round the first free edge it suits, knot buttons down the opening. */
  | { id: PartLook; kind: "binding"; edges: readonly TrimEdge[]; shape: Pick<BindingPart, "width"> }
  | { id: PartLook; kind: "knots"; shape: Pick<KnotPart, "count"> };

/** What is being shaped: a generated part, the garment's own length, or its sleeves' length. */
export type ShapeTarget = { kind: "part"; id: AddedPartId } | { kind: "length" } | { kind: "sleeve" };
/** The ways a target can be shaped: longer (cm), fuller (a ratio: gathered or flared), for a patch or binding wider (cm), and how many knot buttons (D-73). */
export type ShapeKey = "long" | "full" | "wide" | "count";
export type ShapeRange = { value: number; min: number; max: number; step: number };

export type Vec3 = [number, number, number];
/** One piece of the cloth on screen (finished or live): its points in the room (m) and in the pattern (`uv`, m, y up). */
export type ShownPiece = { key: string; pieceId: ClothPieceId; position: ArrayLike<number>; uv: number[]; index: number[] };
/** A closed edge of the garment in the room (m), in order round it, and the way cloth sewn there hangs from it. */
export type EdgeRing = { points: Vec3[]; centre: Vec3; hangs: Vec3 };
/** Farthest the cloth reaches from a ring's middle, seen from it (radians round the upright) at a height (m); 0 where there is none. */
export type ClothReach = (angle: number, y: number) => number;
/** A see-through preview: rows of points, every row as long as the first; `isClosed` joins each row's ends. */
export type GhostSheet = { rows: Vec3[][]; isClosed: boolean };

/**
 * What pressing and dragging the 3D garment changes, like clay (D-69): the garment's length, its sleeves' length, a girth (the
 * size's own number, so front and back stay alike), the hem's width (the side seams' hem corners, front and back alike) or the
 * sleeve's width at its end (both underarm corners).
 */
export type ClayControl =
  | { kind: "length" } | { kind: "sleeve" } | { kind: "girth"; key: "chest" | "waist" | "hip" }
  | { kind: "hemWidth"; pieces: ClothPieceId[] } | { kind: "sleeveWidth" };
/** The way a drag first went: down (longer) or out to the side (wider). */
export type ClayWay = "down" | "out";
/** Where the garment was pressed: the piece, the height (m) and the way the drag went. */
export type ClayPress = { piece: string; y: number; way: ClayWay };
/** The garment's top and bottom (m) and the body's heights (m) that name a girth. */
export type ClayFrame = { top: number; bottom: number; landmarks: { bustY: number; waistY: number; hipY: number; crotchY: number } };
/** The control a press takes hold of, and how many cm of it one cm of drag on the cloth makes. */
export type ClayGrip = { control: ClayControl; perCm: number; way: ClayWay };
/** A control's range, and why it stops where it does going smaller: the size chart's range or the body. */
export type ClayRange = ShapeRange & { floor: "range" | "body" };
/** Why a drag stopped: past the range, smaller than the body, or seams that would no longer match. */
export type ClayLimit = "range" | "body" | "seams";
/** One outline corner a width control moves: its piece, name (`outlineVertices`), which way is out (±1 in x) and how far it is out now (cm). */
export type ClayCorner = { piece: ClothPieceId; name: string; outward: 1 | -1; moved: number; at: { x: number; y: number } };
/** One mesh of the garment as it was when pressed: its piece and its points in the room (m, x y z after one another). */
export type ClayCloth = { pieceId: string; from: Float32Array };
/** What a clay drag holds while it is previewed: the control, the point pressed (m), the garment's top and bottom (m) and its upright middle (x, z). */
export type ClayHold = { control: ClayControl; grab: Vec3; top: number; bottom: number; middle: [number, number] };
