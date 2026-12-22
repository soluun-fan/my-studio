import { WAISTBAND_FINISHED_CM } from "@/lib/constants";
import type { GarmentDesign, GarmentPiece, GarmentSeam } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { flatLines } from "./flatLines";
import { patternPieceOf } from "./patternPieceOf";
import { pieceEdges } from "./pieceEdges";
import { taggedEdgeNames } from "./taggedEdgeNames";
import { waistbandOf } from "./waistbandOf";

const PANEL = [{ name: "top" }, { name: "side" }, { name: "side" }, { name: "hem" }];

/**
 * A skirt: front and back joined at the sides, hanging from an elastic waistband centred on the waist. A circle or gathered skirt
 * (D-77) is the dress's skirt piece, its edges read off its tags; a gathered top is drawn up onto the band by the seam.
 */
export function skirtDesign(spec: GarmentSpec, pattern: DraftedPattern, { landmarks }: Mannequin): GarmentDesign {
  const seamY = landmarks.waistY - WAISTBAND_FINISHED_CM / 200;
  const pieces = (["skirtFront", "skirtBack"] as const).map((id): GarmentPiece => {
    const piece = patternPieceOf(pattern, id);
    const isFront = id === "skirtFront", isShaped = spec.style.skirt && spec.style.skirt !== "straight";
    return {
      key: id, pieceId: id, edges: pieceEdges(piece, isShaped ? taggedEdgeNames(piece) : PANEL), finish: "fabric", hems: ["hem"], lines: flatLines(piece),
      placement: { round: "trunk", turn: isFront ? 0 : Math.PI, at: { x: 0, y: 0 }, y: seamY, across: isFront ? 1 : -1 },
    };
  });
  const seams = ["sideLeft", "sideRight"].map((edge): GarmentSeam => ({ a: ["skirtFront", edge], b: ["skirtBack", edge] }));
  const band = waistbandOf(spec, pattern, pieces, seamY, [["skirtBack", "topLeft"], ["skirtFront", "topLeft"], ["skirtFront", "topRight"], ["skirtBack", "topRight"]]);
  return { pieces: [...pieces, band.piece], seams: [...seams, ...band.seams], underarmY: landmarks.armpitY };
}
