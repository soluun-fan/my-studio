import { WAISTBAND_FINISHED_CM } from "@/lib/constants";
import type { GarmentDesign, GarmentPiece, GarmentSeam } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { flatLines } from "./flatLines";
import { patternPieceOf } from "./patternPieceOf";
import { pieceEdges } from "./pieceEdges";
import { waistbandOf } from "./waistbandOf";

const PANEL = [{ name: "top" }, { name: "side" }, { name: "side" }, { name: "hem" }];

/**
 * A skirt: front and back joined at the sides, hanging from an elastic waistband centred on the waist. Pocket bags in the side
 * seams (D-64) hang inside, out of sight, so the cloth is the skirt drafted without them: it drapes exactly as one without pockets.
 */
export function skirtDesign(spec: GarmentSpec, drafted: DraftedPattern, { landmarks }: Mannequin): GarmentDesign {
  const pattern = spec.style.sidePockets ? draftPattern({ ...spec, style: { ...spec.style, sidePockets: undefined } }) : drafted;
  const seamY = landmarks.waistY - WAISTBAND_FINISHED_CM / 200;
  const pieces = (["skirtFront", "skirtBack"] as const).map((id): GarmentPiece => {
    const piece = patternPieceOf(pattern, id);
    const isFront = id === "skirtFront";
    return {
      key: id, pieceId: id, edges: pieceEdges(piece, PANEL), finish: "fabric", hems: ["hem"], lines: flatLines(piece),
      placement: { round: "trunk", turn: isFront ? 0 : Math.PI, at: { x: 0, y: 0 }, y: seamY, across: isFront ? 1 : -1 },
    };
  });
  const seams = ["sideLeft", "sideRight"].map((edge): GarmentSeam => ({ a: ["skirtFront", edge], b: ["skirtBack", edge] }));
  const band = waistbandOf(spec, pattern, pieces, seamY, [["skirtBack", "topLeft"], ["skirtFront", "topLeft"], ["skirtFront", "topRight"], ["skirtBack", "topRight"]]);
  return { pieces: [...pieces, band.piece], seams: [...seams, ...band.seams], underarmY: landmarks.armpitY };
}
