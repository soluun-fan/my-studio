import { VIEWER } from "@/lib/constants";
import type { GarmentDesign, GarmentPiece, GarmentSeam } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { chestPocket } from "./chestPocket";
import { collarRound } from "./collarRound";
import { cuffPieces } from "./cuffPieces";
import { flatLines } from "./flatLines";
import { hoodPieces } from "./hoodPieces";
import { jacketClosure } from "./jacketClosure";
import { jacketHemBand } from "./jacketHemBand";
import { patternPieceOf } from "./patternPieceOf";
import { pieceEdges } from "./pieceEdges";
import { sleevePieces } from "./sleevePieces";
import { taggedEdgeNames } from "./taggedEdgeNames";

/** A pocket starts this far (m) further out than the front it is sewn to. */
const POCKET_OUT = 0.015;

/** Seams made for a front cut in one piece, sewn to the jacket's two: each edge or mark is on the half its name ends with (a pocket is on the left). */
const onHalves = (seams: GarmentSeam[]): GarmentSeam[] => {
  const half = ([piece, edge]: [string, string]): [string, string] => (piece === "front" ? [edge.endsWith("Right") ? "frontRight" : "frontLeft", edge] : [piece, edge]);
  return seams.map((seam) => ({ ...seam, a: half(seam.a), b: half(seam.b) }));
};

/**
 * A casual jacket worn closed (D-60): the back and two fronts, their opening filled by a zip or buttoned straps, the sleeves set in
 * as a tee's, the collar, rib band or hood round the neck, and on a bomber ribs at the hem and sleeve ends. The two fronts' edges
 * are named as one front's (`…Left`, `…Right`), so whatever is sewn onto a tee's front is sewn onto them (`onHalves`).
 */
export function jacketDesign(spec: GarmentSpec, pattern: DraftedPattern, mannequin: Mannequin): GarmentDesign {
  const { style: { collar = "henley", closure, hasPocket } } = spec;
  const [drafted, backDraft] = [patternPieceOf(pattern, "front"), patternPieceOf(pattern, "back")];
  const hems = pattern.pieces.some(({ id }) => id === "hemBand") ? [] : ["hem", "hemLeft", "hemRight"];
  const placed = { round: "trunk" as const, at: { x: 0, y: 0 }, y: VIEWER.neckY };
  const body = (key: string, pieceId: "front" | "back", isMirrored: boolean): GarmentPiece => {
    const piece = pieceId === "front" ? drafted : backDraft;
    const edges = pieceEdges(piece, taggedEdgeNames(piece), isMirrored).map((edge) => (pieceId === "front" ? { ...edge, name: edge.name + (isMirrored ? "Right" : "Left") } : edge));
    return { key, pieceId, edges, finish: "fabric", hems, lines: flatLines(piece, isMirrored), placement: { ...placed, turn: pieceId === "front" ? 0 : Math.PI, across: pieceId === "front" ? 1 : -1 } };
  };
  const [back, right] = [body("back", "back", false), body("frontRight", "front", true)];
  const pocket = hasPocket ? chestPocket(body("frontLeft", "front", false), drafted) : null;
  const left = pocket?.front ?? body("frontLeft", "front", false);
  // Both halves as one front, for the parts a tee shares.
  const front: GarmentPiece = { ...left, key: "front", edges: [...left.edges, ...right.edges] };
  const [foot, top] = front.edges.find(({ name }) => name === "placketLeft")!.points.reduce(([low, high], { y }) => [Math.max(low, y), Math.min(high, y)], [-Infinity, Infinity]);
  const halfOpening = drafted.start.x / 100;
  const rib = jacketHemBand(pattern, [back, left, right], VIEWER.neckY - foot);
  const ribDepth = rib.pieces.length ? pattern.pieces.find(({ id }) => id === "hemBand")!.dimensions.find(({ kind }) => kind === "bandWidth")!.value / 200 : 0;
  const closing = jacketClosure(front, halfOpening, [top, foot, foot + ribDepth], closure === "zip");
  const sleeves = sleevePieces(pattern, mannequin, front);
  const neck = collar === "hood" ? hoodPieces(pattern, mannequin) : collarRound([front, back, ...closing.pieces], pattern.neckbandLength / 100, collar);
  const cuffs = cuffPieces(pattern, sleeves.pieces);
  const seams: GarmentSeam[] = ["shoulderLeft", "shoulderRight", "sideLeft", "sideRight"].map((edge) => ({ a: ["front", edge], b: ["back", edge] }));
  const underarm = drafted.dimensions.find(({ kind }) => kind === "quarterChest")!.from.y / 100;
  return {
    pieces: [back, left, right, ...closing.pieces, ...sleeves.pieces, ...cuffs.pieces, ...neck.pieces, ...rib.pieces, ...(pocket ? [{ ...pocket.pocket, placement: { ...placed, turn: 0, across: 1 as const, out: POCKET_OUT } }] : [])],
    seams: onHalves([...seams, ...closing.seams, ...sleeves.seams, ...cuffs.seams, ...neck.seams, ...rib.seams, ...(pocket ? [pocket.seam] : [])]),
    underarmY: VIEWER.neckY - underarm,
  };
}
