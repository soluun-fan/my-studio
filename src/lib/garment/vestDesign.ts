import { VEST_STEP_SEWING, VIEWER } from "@/lib/constants";
import { LAYER_GAP } from "./layerGap";
import type { GarmentDesign, GarmentPiece, GarmentSeam } from "@/types/garment";
import type { DraftedPattern, GarmentSpec, PatternPiece, PieceId } from "@/types/pattern";
import { flatLines } from "./flatLines";
import { patternPieceOf } from "./patternPieceOf";
import { pieceEdges } from "./pieceEdges";
import { taggedEdgeNames } from "./taggedEdgeNames";
import { vestSewingStages } from "./vestSewingStages";
import { vestSideTacks } from "./vestSideTacks";

/** Front edges drawn against the way the back's matching edge runs (the inner front and the flap's side are walked upwards). */
const BACKWARDS = new Set(["shoulderRight", "armholeRight", "sideHighRight", "sideLowRight"]);

const seam = (a: [string, string], b: [string, string]): GarmentSeam => ({ a, b });

/** Where the outer front starts outside the inner front (m, owner 2026-12-23): it is kept outside it for the whole drape. */
const OUTER_START = 0.005;

/** A drafted piece laid round the trunk, the back turned to face away; the outer front (`isOuter`) over the inner front. */
function trunkPiece(piece: PatternPiece, key: string, turn: number, isOuter = false): GarmentPiece {
  const names = taggedEdgeNames(piece).map((name) => (BACKWARDS.has(name.name) ? { ...name, isBackwards: true } : name));
  return {
    key, pieceId: piece.id, edges: pieceEdges(piece, names), finish: "fabric", hems: ["hem"], lines: flatLines(piece),
    placement: { round: "trunk", turn, at: { x: 0, y: 0 }, y: VIEWER.neckY, across: turn === 0 ? 1 : -1, ...(isOuter ? { layer: 1 } : { out: LAYER_GAP - OUTER_START }) },
  };
}

/**
 * The хантааз (D-98) for the 3D engine, cut from the 2D pattern itself, so edits there reach it: back, inner front, and the
 * outer front lapping over it to the right side seam, where three plies are sewn from the notch to the hem (as the deel's,
 * D-32), and the knot button holds the flap's corner to the inner front, the two side buttons the flap beside the side seam. The
 * facings lie inside and are not draped.
 */
export function vestDesign(pattern: DraftedPattern, spec: GarmentSpec): GarmentDesign {
  const piece = (id: PieceId) => patternPieceOf(pattern, id);
  const back = trunkPiece(piece("back"), "back", Math.PI);
  const tacks = vestSideTacks(spec);
  const outer = { ...trunkPiece(piece("vestOuterFront"), "vestOuterFront", 0, true), marks: tacks };
  // The knot button holds the flap's corner to the inner front: a short mark there, sewn to the corner's edge.
  const hold = outer.edges.find(({ name }) => name === "engerButton")!.points;
  const inner = { ...trunkPiece(piece("vestInnerFront"), "vestInnerFront", 0), marks: [{ name: "button", points: hold }, ...tacks] };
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
    ...tacks.map(({ name }) => seam([O, `mark:${name}`], [I, `mark:${name}`])),
  ];
  const underarm = piece("back").dimensions.find(({ kind }) => kind === "quarterChest")!.from.y / 100;
  return { pieces: [back, outer, inner], seams, underarmY: VIEWER.neckY - underarm, ...(VEST_STEP_SEWING ? { sewing: vestSewingStages() } : {}) };
}
