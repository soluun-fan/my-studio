import { NECKBAND_FINISHED_CM, VIEWER } from "@/lib/constants";
import type { GarmentDesign, GarmentPiece, GarmentSeam } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { bandedEdges } from "./bandedEdges";
import { armholeBandPieces } from "./armholeBandPieces";
import { bandPiece } from "./bandPiece";
import { cuffPieces } from "./cuffPieces";
import { dressSkirtPieces } from "./dressSkirtPieces";
import { flatLines } from "./flatLines";
import { patternPieceOf } from "./patternPieceOf";
import { pieceEdges } from "./pieceEdges";
import { chestPocket } from "./chestPocket";
import { collarNeck } from "./collarNeck";
import { hoodPieces } from "./hoodPieces";
import { raglanNeckEdges } from "./raglanNeckEdges";
import { sashRing } from "./sashRing";
import { sleevePieces } from "./sleevePieces";
import { splitWaistEdge } from "./splitWaistEdge";
import { taggedEdgeNames } from "./taggedEdgeNames";
import { zipTapes } from "./zipTapes";

/** Edges turned back and stitched: the hem, and side slits left open above it (photo plan E1). */
const HEMMED = new Set(["hem", "slitLeft", "slitRight"]);
/** Finished height (cm) of the off-the-shoulder top band (D-37). */
const TOP_BAND_CM = 2.5;
/**
 * Its elastic holds it to this share of the chest: snug above the bust, which it cannot slip past, so the dress stays up
 * with nothing over the shoulders (D-37). TODO(pattern-maker).
 */
const TOP_BAND_GRIP = 0.85;
/** A back zip's tapes (P2.2): on the back's +x half, and on the other. */
const BACK_ZIP = { under: "backZipUnder", over: "backZipOver" };

/**
 * A tee or a sleeveless dress: front and back joined at the shoulders and sides, a rib neckband and, on a tee, two sleeves.
 * An off-the-shoulder dress has no shoulders, and a band round its top edge instead; a dress with a waist seam has its skirt
 * sewn on there (D-39) and may wear a sash over it (D-38). A collared tee has its collar and placket in place of the neckband (D-49), a hooded one its hood (D-58); a pocket is sewn onto the front (D-55).
 * Each edge is named by the tag its drafted segment carries.
 */
export function topDesign(spec: GarmentSpec, pattern: DraftedPattern, mannequin: Mannequin): GarmentDesign {
  const pieces = (["front", "back"] as const).map((id): GarmentPiece => {
    const piece = patternPieceOf(pattern, id);
    const isFront = id === "front";
    const edges = splitWaistEdge(pieceEdges(piece, taggedEdgeNames(piece)));
    return {
      key: id, pieceId: id, edges, finish: "fabric", hems: edges.filter(({ name }) => HEMMED.has(name)).map(({ name }) => name), lines: flatLines(piece),
      placement: { round: "trunk", turn: isFront ? 0 : Math.PI, at: { x: 0, y: 0 }, y: VIEWER.neckY, across: isFront ? 1 : -1 },
    };
  });
  const pocket = spec.style.hasPocket ? chestPocket(pieces[0], patternPieceOf(pattern, "front")) : null;
  if (pocket) pieces[0] = pocket.front;
  const isOffShoulder = pieces[0].edges.some(({ name }) => name === "topLeft");
  const joined = isOffShoulder ? ["sideLeft", "sideRight"] : ["shoulderLeft", "shoulderRight", "sideLeft", "sideRight"];
  // A raglan bodice has no shoulders: its sleeves reach the neck instead.
  const seams = joined.filter((edge) => pieces[0].edges.some(({ name }) => name === edge)).map((edge): GarmentSeam => ({ a: ["front", edge], b: ["back", edge] }));
  const sleeves = sleevePieces(pattern, mannequin, pieces[0]);
  const isRaglan = sleeves.pieces.some(({ edges }) => edges.some(({ name }) => name === "neck"));
  const open = isOffShoulder ? "top" : "neck";
  const topEdgeY = isOffShoulder ? pieces[1].edges.find(({ name }) => name === "topLeft")!.points[0].y : 0;
  const length = pattern.neckbandLength / 100;
  // P2.2: a back zip's tapes fill the opening at centre back, and the band runs from one tape's top round to the other's, open there.
  const zip = pieces[1].edges.some(({ name }) => name === "placketLeft") ? zipTapes(pieces[1], BACK_ZIP) : null;
  const round: [string, string][] = [["back", `${open}Left`], ["front", `${open}Left`], ["front", `${open}Right`], ["back", `${open}Right`]];
  const banded = zip
    ? bandedEdges([...pieces, ...zip.pieces], [[BACK_ZIP.under, "topOut"], ...round, [BACK_ZIP.over, "topOut"]]).map((edge, k) => ({ ...edge, isAgainst: k === 2 || k === 4 }))
    : bandedEdges(pieces, round);
  const { collar } = spec.style;
  const band = collar === "hood" ? hoodPieces(pattern, mannequin) : collar ? collarNeck(pieces, length, collar, spec.style.closure) : bandPiece(
    isOffShoulder
      ? { id: "topBand", length, height: TOP_BAND_CM / 100, y: VIEWER.neckY - topEdgeY, elasticLength: Math.min(length, (spec.measurements.chest / 100) * TOP_BAND_GRIP) }
      : { id: "neckband", length, height: NECKBAND_FINISHED_CM / 100, y: VIEWER.neckY, isOpen: Boolean(zip) },
    isRaglan ? raglanNeckEdges(pieces, sleeves.pieces) : banded,
  );
  const cuffs = cuffPieces(pattern, sleeves.pieces);
  const bindings = armholeBandPieces(pattern, mannequin, pieces);
  const skirt = dressSkirtPieces(pattern, pieces);
  const sash = sashRing(pattern, mannequin, pieces, VIEWER.neckY, spec.style.sashFit);
  // The chest is measured across at the underarm.
  const underarm = patternPieceOf(pattern, "front").dimensions.find(({ kind }) => kind === "quarterChest")!.from.y / 100;
  return {
    pieces: [...pieces, ...(zip ? zip.pieces : []), ...sleeves.pieces, ...cuffs.pieces, ..."pieces" in band ? band.pieces : [band.piece], ...bindings.pieces, ...skirt.pieces, ...sash.pieces, ...(pocket ? [pocket.pocket] : [])],
    seams: [...seams, ...(zip ? zip.seams : []), ...sleeves.seams, ...cuffs.seams, ...band.seams, ...bindings.seams, ...skirt.seams, ...sash.seams, ...(pocket ? [pocket.seam] : [])],
    underarmY: VIEWER.neckY - underarm, ...(sash.drawnIn && { drawnIn: sash.drawnIn }),
  };
}
