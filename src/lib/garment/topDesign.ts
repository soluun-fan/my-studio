import { NECKBAND_FINISHED_CM, VIEWER } from "@/lib/constants";
import type { GarmentDesign, GarmentPiece, GarmentSeam } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { bandedEdges } from "./bandedEdges";
import { bandPiece } from "./bandPiece";
import { dressSkirtPieces } from "./dressSkirtPieces";
import { flatLines } from "./flatLines";
import { patternPieceOf } from "./patternPieceOf";
import { pieceEdges } from "./pieceEdges";
import { sashRing } from "./sashRing";
import { sleevePieces } from "./sleevePieces";
import { splitWaistEdge } from "./splitWaistEdge";
import { taggedEdgeNames } from "./taggedEdgeNames";

/** Finished height (cm) of the off-the-shoulder top band (D-37). */
const TOP_BAND_CM = 2.5;

/**
 * A tee or a sleeveless dress: front and back joined at the shoulders and sides, a rib neckband and, on a tee, two sleeves.
 * An off-the-shoulder dress has no shoulders, and a band round its top edge instead; a dress with a waist seam has its skirt
 * sewn on there (D-39) and may wear a sash over it (D-38). Each edge is named by the tag its drafted segment carries.
 */
export function topDesign(spec: GarmentSpec, pattern: DraftedPattern, mannequin: Mannequin): GarmentDesign {
  const pieces = (["front", "back"] as const).map((id): GarmentPiece => {
    const piece = patternPieceOf(pattern, id);
    const isFront = id === "front";
    const edges = splitWaistEdge(pieceEdges(piece, taggedEdgeNames(piece)));
    return {
      key: id, pieceId: id, edges, finish: "fabric", hems: edges.some(({ name }) => name === "hem") ? ["hem"] : [], lines: flatLines(piece),
      placement: { round: "trunk", turn: isFront ? 0 : Math.PI, at: { x: 0, y: 0 }, y: VIEWER.neckY, across: isFront ? 1 : -1 },
    };
  });
  const isOffShoulder = pieces[0].edges.some(({ name }) => name === "topLeft");
  const joined = isOffShoulder ? ["sideLeft", "sideRight"] : ["shoulderLeft", "shoulderRight", "sideLeft", "sideRight"];
  const seams = joined.map((edge): GarmentSeam => ({ a: ["front", edge], b: ["back", edge] }));
  const open = isOffShoulder ? "top" : "neck";
  const topEdgeY = isOffShoulder ? pieces[1].edges.find(({ name }) => name === "topLeft")!.points[0].y : 0;
  const band = bandPiece(
    { id: isOffShoulder ? "topBand" : "neckband", length: pattern.neckbandLength / 100, height: (isOffShoulder ? TOP_BAND_CM : NECKBAND_FINISHED_CM) / 100, y: VIEWER.neckY - topEdgeY },
    bandedEdges(pieces, [["back", `${open}Left`], ["front", `${open}Left`], ["front", `${open}Right`], ["back", `${open}Right`]]),
  );
  const sleeves = sleevePieces(pattern, mannequin, pieces[0]);
  const skirt = dressSkirtPieces(pattern, pieces);
  const sash = sashRing(pattern, spec.measurements.waist, pieces, VIEWER.neckY);
  // The chest is measured across at the underarm.
  const underarm = patternPieceOf(pattern, "front").dimensions.find(({ kind }) => kind === "quarterChest")!.from.y / 100;
  return {
    pieces: [...pieces, ...sleeves.pieces, band.piece, ...skirt.pieces, ...sash.pieces],
    seams: [...seams, ...sleeves.seams, ...band.seams, ...skirt.seams, ...sash.seams],
    underarmY: VIEWER.neckY - underarm,
  };
}
