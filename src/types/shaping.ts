import type { AddedPartId, EdgePart, PartEdge, PatchPart } from "./addedPart";
import type { ClothPieceId } from "./freePiece";

/** The ready-made parts of the Parts tray. */
export type PartRecipeId = "ruffle" | "flounce" | "tier" | "peplum" | "cape" | "bellCuff" | "band" | "patch";
/** One ready-made part: the edges it looks good on, best first (a patch goes on the front), and the numbers it starts with. */
export type PartRecipe =
  | { id: PartRecipeId; kind: "edge"; edges: readonly PartEdge[]; shape: Pick<EdgePart, "depth" | "gather" | "flare"> }
  | { id: PartRecipeId; kind: "patch"; shape: Pick<PatchPart, "at" | "width" | "depth"> };

/** What is being shaped: a generated part, the garment's own length, or its sleeves' length. */
export type ShapeTarget = { kind: "part"; id: AddedPartId } | { kind: "length" } | { kind: "sleeve" };
/** The ways a target can be shaped: longer (cm), fuller (a ratio: gathered or flared) and, for a patch, wider (cm). */
export type ShapeKey = "long" | "full" | "wide";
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
