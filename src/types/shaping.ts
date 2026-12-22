import type { AddedPartId, BindingPart, EdgePart, KnotPart, PartEdge, PartLook, PatchLook, PatchPart, TrimEdge } from "./addedPart";
import type { ClothPieceId } from "./freePiece";

/** One ready-made part: the edges it looks good on, best first (a patch goes on the front), and the numbers it starts with. */
export type PartRecipe =
  | { id: PartLook; kind: "edge"; edges: readonly PartEdge[]; shape: Pick<EdgePart, "depth" | "gather" | "flare"> }
  | { id: PartLook; kind: "patch"; shape: Pick<PatchPart, "at" | "width" | "depth">; look?: PatchLook }
  /** D-71: a binding round the first free edge it suits, knot buttons down the opening. */
  | { id: PartLook; kind: "binding"; edges: readonly TrimEdge[]; shape: Pick<BindingPart, "width"> }
  | { id: PartLook; kind: "knots"; shape: Pick<KnotPart, "count"> };

/** What is being shaped: a generated part, the garment's own length, or its sleeves' length. */
export type ShapeTarget = { kind: "part"; id: AddedPartId } | { kind: "length" } | { kind: "sleeve" };
/** The ways a target can be shaped: longer (cm), fuller (a ratio: gathered or flared), for a patch or binding wider (cm), and how many knot buttons (D-71). */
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
