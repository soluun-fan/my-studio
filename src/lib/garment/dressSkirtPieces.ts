import { VIEWER } from "@/lib/constants";
import type { GarmentDesign, GarmentPiece, GarmentSeam } from "@/types/garment";
import type { DraftedPattern } from "@/types/pattern";
import { flatLines } from "./flatLines";
import { patternPieceOf } from "./patternPieceOf";
import { pieceEdges } from "./pieceEdges";
import { taggedEdgeNames } from "./taggedEdgeNames";

/**
 * A dress's skirt when the pattern has one (D-39): front and back joined at the sides and sewn at the top to the bodice's
 * waist (`waistLeft`/`waistRight` on `bodices`), starting round the body at the waist seam's height. None without a skirt.
 */
export function dressSkirtPieces(pattern: DraftedPattern, bodices: GarmentPiece[]): Pick<GarmentDesign, "pieces" | "seams"> {
  if (!pattern.pieces.some(({ id }) => id === "skirtFront")) return { pieces: [], seams: [] };
  // The back has no bust drop, so its waist edge sits level at the waist seam's height (m below the neck point).
  const back = bodices.find(({ key }) => key === "back")!;
  const waistY = back.edges.find(({ name }) => name === "waistRight")!.points[0].y;
  const pieces = (["skirtFront", "skirtBack"] as const).map((id): GarmentPiece => {
    const piece = patternPieceOf(pattern, id);
    const isFront = id === "skirtFront";
    return {
      key: id, pieceId: id, edges: pieceEdges(piece, taggedEdgeNames(piece)), finish: "fabric", hems: ["hem"], lines: flatLines(piece),
      placement: { round: "trunk", turn: isFront ? 0 : Math.PI, at: { x: 0, y: 0 }, y: VIEWER.neckY - waistY, across: isFront ? 1 : -1 },
    };
  });
  const sides = ["sideLeft", "sideRight"].map((edge): GarmentSeam => ({ a: ["skirtFront", edge], b: ["skirtBack", edge] }));
  const waist = (["front", "back"] as const).flatMap((side) => (["Left", "Right"] as const).map((half): GarmentSeam => ({
    a: [side, `waist${half}`], b: [side === "front" ? "skirtFront" : "skirtBack", `top${half}`],
  })));
  return { pieces, seams: [...sides, ...waist] };
}
