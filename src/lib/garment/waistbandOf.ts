import { WAISTBAND_FINISHED_CM } from "@/lib/constants";
import type { GarmentPiece } from "@/types/garment";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { edgeEndIndex } from "@/lib/pattern/edgeEndIndex";
import { bandedEdges } from "./bandedEdges";
import { bandPiece } from "./bandPiece";
import { patternPieceOf } from "./patternPieceOf";

/** Waist elastic is cut a little shorter than the waist, so it holds the garment up. */
const ELASTIC_SHARE = 0.92;

/** The elastic waistband of a skirt or trousers, its seam `seamY` high, round the top edges listed from centre back over the left side. */
export function waistbandOf({ measurements }: GarmentSpec, pattern: DraftedPattern, pieces: GarmentPiece[], seamY: number, order: [string, string][]) {
  const band = patternPieceOf(pattern, "waistband").outline;
  const length = band[edgeEndIndex(band, 0)].to.x / 100;
  const elasticLength = Math.min(length, (measurements.waist / 100) * ELASTIC_SHARE);
  return bandPiece({ id: "waistband", length, height: WAISTBAND_FINISHED_CM / 100, y: seamY, elasticLength }, bandedEdges(pieces, order));
}
