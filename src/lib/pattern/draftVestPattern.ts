import type { DraftedPattern, GarmentSpec, PieceDraft } from "@/types/pattern";
import { draftVestBack } from "./draftVestBack";
import { draftVestInnerFront } from "./draftVestInnerFront";
import { draftVestOuterFront } from "./draftVestOuterFront";
import { edgeLength } from "./edgeLength";
import { finishPiece } from "./finishPiece";
import { layoutPieces } from "./layoutPieces";
import { vestFacings } from "./vestFacings";
import { vestShape } from "./vestShape";

/** The seams joining back and fronts: the back's edge (both halves alike, it is on the fold) and the front edges sewn to it. */
const SEAMS: [backEdge: string, fronts: [PieceDraft["id"], string][]][] = [
  ["shoulder", [["vestOuterFront", "shoulderLeft"], ["vestInnerFront", "shoulderRight"]]],
  ["sideHigh", [["vestOuterFront", "sideHighLeft"], ["vestInnerFront", "sideHighRight"]]],
  ["sideLow", [["vestOuterFront", "sideLowLeft"], ["vestInnerFront", "sideLowRight"], ["vestOuterFront", "sideLowRight"]]],
];

/** The largest length difference (cm) between two edges sewn together. */
function mismatchOf(pieces: PieceDraft[]): number {
  const [back] = pieces;
  const byId = (id: PieceDraft["id"]) => pieces.find((piece) => piece.id === id)!;
  return Math.max(...SEAMS.flatMap(([edge, fronts]) => fronts.map(([id, name]) => Math.abs(edgeLength(back, edge) - edgeLength(byId(id), name)))));
}

/**
 * The хантааз (Mongolian vest, D-75): no sleeves, no collar, a round neck, its outer front lapping across to the wearer's right
 * side seam as a deel's does. Back on the fold, outer and inner front cut once each, then the facings of neck, энгэр and
 * armholes. Drafted on the flat jacket block (ALD p.142) from the chest and the length (from the neck point).
 */
export function draftVestPattern(spec: GarmentSpec): DraftedPattern {
  const shape = vestShape(spec);
  const main = [draftVestBack(shape), draftVestOuterFront(shape), draftVestInnerFront(shape)];
  const drafts = [...main, ...vestFacings(main[0], main[1], main[2])];
  const pieces = drafts.map((draft) => finishPiece(draft, spec.style.seamAllowance));
  const [back, outer, inner] = main;
  const necklineLength = 2 * edgeLength(back, "neck") + edgeLength(outer, "neckLeft") + edgeLength(inner, "neckRight");
  return { pieces, ...layoutPieces(pieces), armholeLength: 0, sleeveCapLength: 0, necklineLength, neckbandLength: 0, seamMismatch: mismatchOf(main) };
}
