import type { ClothPieceId } from "@/types/freePiece";
import type { DraftedPattern } from "@/types/pattern";
import type { PrintPlan } from "@/types/prints";
import { pieceAnchors } from "./pieceAnchors";

/** How far (cm) below the neck on the centre line a placed motif's top sits. */
const BELOW_NECK_CM = 6;

/**
 * Where the single placed motif lies (D-72): on the centre line of the back or front piece (a piece cut in one over the shoulder,
 * the deel's, carries the back below its shoulder fold), its top 6 cm below the neckline there. Frame cm of that piece; null
 * without a motif or a piece for it.
 */
export function motifPlacement(pattern: DraftedPattern, plan: PrintPlan | undefined): { piece: ClothPieceId; x: number; y: number; width: number; isBehindFold: boolean } | null {
  const motif = plan?.motif;
  if (!motif) return null;
  const word = motif.at === "centreBack" ? /back/i : /front/i;
  const piece = pattern.pieces.find(({ id }) => word.test(id) && !/band|collar|facing/i.test(id)) ?? pattern.pieces.find((each) => pieceAnchors(each).foldY !== undefined);
  if (!piece) return null;
  const anchors = pieceAnchors(piece), x = anchors.foldX ?? (piece.bounds.minX + piece.bounds.maxX) / 2;
  const points = [piece.start, ...piece.outline.map(({ to }) => to)];
  const onCentre = points.filter((point) => Math.abs(point.x - x) < 3).map(({ y }) => y);
  const isBehindFold = motif.at === "centreBack" && anchors.foldY !== undefined && !word.test(piece.id);
  const neck = isBehindFold ? (anchors.foldY ?? 0) : onCentre.length ? Math.min(...onCentre) : piece.bounds.minY;
  return { piece: piece.id, x, y: neck + BELOW_NECK_CM + motif.widthCm / 2, width: motif.widthCm, isBehindFold };
}
