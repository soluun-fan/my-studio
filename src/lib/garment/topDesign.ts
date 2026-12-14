import { NECKBAND_FINISHED_CM, NECKBAND_SEAM_FOLD, VIEWER } from "@/lib/constants";
import type { GarmentDesign, GarmentPiece, GarmentSeam } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { DraftedPattern } from "@/types/pattern";
import { bandedEdges } from "./bandedEdges";
import { bandPiece } from "./bandPiece";
import { flatLines } from "./flatLines";
import { patternPieceOf } from "./patternPieceOf";
import { pieceEdges } from "./pieceEdges";
import { sleevePieces } from "./sleevePieces";

const BODICE = [{ name: "neck" }, { name: "shoulder" }, { name: "armhole", split: ["armholeTop", "armholeLow"] as [string, string] }, { name: "side" }, { name: "side" }, { name: "hem" }];

/** A tee or a sleeveless dress: front and back joined at the shoulders and sides, a rib neckband and, on a tee, two sleeves. */
export function topDesign(pattern: DraftedPattern, mannequin: Mannequin): GarmentDesign {
  const pieces = (["front", "back"] as const).map((id): GarmentPiece => {
    const piece = patternPieceOf(pattern, id);
    const isFront = id === "front";
    return {
      key: id, pieceId: id, edges: pieceEdges(piece, BODICE), finish: "fabric", hems: ["hem"], lines: flatLines(piece),
      placement: { round: "trunk", turn: isFront ? 0 : Math.PI, at: { x: 0, y: 0 }, y: VIEWER.neckY, across: isFront ? 1 : -1 },
    };
  });
  const seams = ["shoulderLeft", "shoulderRight", "sideLeft", "sideRight"].map((edge): GarmentSeam => ({ a: ["front", edge], b: ["back", edge] }));
  const neckband = bandPiece(
    { id: "neckband", length: pattern.neckbandLength / 100, height: NECKBAND_FINISHED_CM / 100, y: VIEWER.neckY },
    bandedEdges(pieces, [["back", "neckLeft"], ["front", "neckLeft"], ["front", "neckRight"], ["back", "neckRight"]]),
  );
  const sleeves = sleevePieces(pattern, mannequin, pieces[0]);
  return { pieces: [...pieces, ...sleeves.pieces, neckband.piece], seams: [...seams, ...sleeves.seams, ...neckband.seams.map((seam) => (seam.b[0] === "neckband" ? seam : { ...seam, fold: NECKBAND_SEAM_FOLD }))], underarmY: VIEWER.neckY - Math.max(...pieces[0].edges.filter(({ name }) => name.startsWith("armhole")).flatMap(({ points }) => points.map(({ y }) => y))) };
}
