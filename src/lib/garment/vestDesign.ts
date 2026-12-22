import { VIEWER } from "@/lib/constants";
import type { GarmentDesign, GarmentPiece, GarmentSeam } from "@/types/garment";
import type { DraftedPattern, PatternPiece, PieceId } from "@/types/pattern";
import { flatLines } from "./flatLines";
import { patternPieceOf } from "./patternPieceOf";
import { pieceEdges } from "./pieceEdges";
import { taggedEdgeNames } from "./taggedEdgeNames";

/** Front edges drawn against the way the back's matching edge runs (the inner front and the flap's side are walked upwards). */
const BACKWARDS = new Set(["shoulderRight", "armholeRight", "sideHighRight", "sideLowRight"]);

const seam = (a: [string, string], b: [string, string]): GarmentSeam => ({ a, b });

/** A drafted piece laid round the trunk: the back turned to face away, the outer front `layer` 1 over the inner front. */
function trunkPiece(piece: PatternPiece, key: string, turn: number, layer: number): GarmentPiece {
  const names = taggedEdgeNames(piece).map((name) => (BACKWARDS.has(name.name) ? { ...name, isBackwards: true } : name));
  return {
    key, pieceId: piece.id, edges: pieceEdges(piece, names), finish: "fabric", hems: ["hem"], lines: flatLines(piece),
    placement: { round: "trunk", turn, at: { x: 0, y: 0 }, y: VIEWER.neckY, across: turn === 0 ? 1 : -1, layer },
  };
}

/**
 * The хантааз (D-75) for the 3D engine, cut from the 2D pattern itself, so edits there reach it: back, inner front, and the
 * outer front lapping over it to the right side seam, where three plies are sewn from the notch to the hem (as the deel's,
 * D-32), and the knot button holds the flap's corner to the inner front. The facings lie inside and are not draped.
 */
export function vestDesign(pattern: DraftedPattern): GarmentDesign {
  const piece = (id: PieceId) => patternPieceOf(pattern, id);
  const back = trunkPiece(piece("back"), "back", Math.PI, 0);
  const outer = trunkPiece(piece("vestOuterFront"), "vestOuterFront", 0, 1);
  // The knot button holds the flap's corner to the inner front: a short mark there, sewn to the corner's edge.
  const hold = outer.edges.find(({ name }) => name === "engerButton")!.points;
  const inner = { ...trunkPiece(piece("vestInnerFront"), "vestInnerFront", 0, 0), marks: [{ name: "button", points: hold }] };
  const [B, O, I] = [back.key, outer.key, inner.key];
  const seams: GarmentSeam[] = [
    seam([O, "shoulderLeft"], [B, "shoulderLeft"]),
    seam([I, "shoulderRight"], [B, "shoulderRight"]),
    seam([O, "sideHighLeft"], [B, "sideHighLeft"]),
    seam([O, "sideLowLeft"], [B, "sideLowLeft"]),
    seam([I, "sideHighRight"], [B, "sideHighRight"]),
    seam([I, "sideLowRight"], [B, "sideLowRight"]),
    seam([O, "sideLowRight"], [B, "sideLowRight"]),
    seam([O, "engerButton"], [I, "mark:button"]),
  ];
  const underarm = piece("back").dimensions.find(({ kind }) => kind === "quarterChest")!.from.y / 100;
  return { pieces: [back, outer, inner], seams, underarmY: VIEWER.neckY - underarm };
}
