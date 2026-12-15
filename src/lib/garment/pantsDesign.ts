import { WAISTBAND_FINISHED_CM } from "@/lib/constants";
import { crotchHeight } from "@/lib/mannequin/crotchHeight";
import type { GarmentDesign, GarmentPiece, GarmentSeam } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { edgeEndIndex } from "@/lib/pattern/edgeEndIndex";
import { flatLines } from "./flatLines";
import { patternPieceOf } from "./patternPieceOf";
import { pieceEdges } from "./pieceEdges";
import { waistbandOf } from "./waistbandOf";

const LEG = [{ name: "top" }, { name: "side" }, { name: "hem" }, { name: "inseam" }, { name: "crotch" }];
/** Gap (m) left at the centre between the two legs' crotch points. */
const BETWEEN = 0.005;
/** Trousers hang with their crotch this far (m) below the body's. */
const CROTCH_EASE = 0.03;

/** Trousers: two fronts hang before the legs and two backs behind them, sewn at the sides, inseams and crotch, under an elastic waistband. */
export function pantsDesign(spec: GarmentSpec, pattern: DraftedPattern, { landmarks, surface }: Mannequin): GarmentDesign {
  // At the waist, or below it when the rise is too short to reach that high.
  const front = patternPieceOf(pattern, "pantsFront").outline;
  const rise = front[edgeEndIndex(front, 3)].to.y / 100;
  const seamY = Math.min(landmarks.waistY - WAISTBAND_FINISHED_CM / 200, crotchHeight(surface) - CROTCH_EASE + rise);
  const pieces = (["pantsFront", "pantsBack"] as const).flatMap((id) => (["Left", "Right"] as const).map((side): GarmentPiece => {
    const piece = patternPieceOf(pattern, id);
    const isRight = side === "Right", isFront = id === "pantsFront";
    const edges = pieceEdges(piece, LEG, isRight);
    // The crotch points stand past the centre: the legs start far enough apart for them not to overlap.
    const reach = Math.max(...edges.flatMap((edge) => edge.points.map(({ x }) => (isRight ? x : -x)))) + BETWEEN;
    return {
      key: id + side, pieceId: id, edges, finish: "fabric", hems: ["hem"], lines: flatLines(piece, isRight),
      placement: { round: "trunk", turn: isFront ? 0 : Math.PI, at: { x: isRight ? reach : -reach, y: 0 }, y: seamY, across: isFront ? 1 : -1 },
    };
  }));
  const seams: GarmentSeam[] = [];
  for (const side of ["Left", "Right"]) for (const edge of ["side", "inseam"]) seams.push({ a: [`pantsFront${side}`, edge], b: [`pantsBack${side}`, edge] });
  for (const id of ["pantsFront", "pantsBack"]) seams.push({ a: [`${id}Left`, "crotch"], b: [`${id}Right`, "crotch"] });
  const band = waistbandOf(spec, pattern, pieces, seamY, [["pantsBackLeft", "top"], ["pantsFrontLeft", "top"], ["pantsFrontRight", "top"], ["pantsBackRight", "top"]]);
  return { pieces: [...pieces, band.piece], seams: [...seams, ...band.seams], underarmY: landmarks.armpitY };
}
