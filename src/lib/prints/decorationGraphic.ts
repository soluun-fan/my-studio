import { GRAPHIC } from "@/lib/graphics/graphicSettings";
import type { PhotoDecoration } from "@/types/photoDecoration";
import type { DraftedPattern } from "@/types/pattern";
import type { PieceGraphic } from "@/types/pieceGraphic";
import { decorationPiece } from "./decorationPiece";
import { deelDecorationGraphic } from "./deelDecorationGraphic";
import { pieceAnchors } from "./pieceAnchors";

const clamp = (value: number, low: number, high: number) => (low > high ? (low + high) / 2 : Math.min(high, Math.max(low, value)));

/**
 * A decoration cut from a photo as a graphic on its pattern piece (D-82), at the spot it was seen, frame cm of that piece: across from
 * the centre line (a piece cut on the fold carries both sides, the wearer's left towards its body, as the 3D layout lays it; one of a
 * pair, a jacket's front or a trouser leg, carries it on the wearer's side only, `side`); down as the same share of the piece from its
 * top to its hem; on a sleeve as far down from the cap as down the arm, on its front half. Its width as seen, no wider than the piece.
 */
export function decorationGraphic(pattern: DraftedPattern, decoration: PhotoDecoration, name: string): Omit<PieceGraphic, "id"> | null {
  const { kind, spot, src } = decoration, piece = decorationPiece(pattern, spot.region);
  if (!piece) return null;
  if (piece.id === "deelBody") return deelDecorationGraphic(piece, decoration, name);
  const { minX, maxX, minY, maxY } = piece.bounds, middle = (minX + maxX) / 2;
  const width = clamp(spot.widthCm, GRAPHIC.smallestCm, Math.max(GRAPHIC.smallestCm, (maxX - minX) * 0.9)), height = width * spot.aspect;
  const base = { piece: piece.id, name, src, width, aspect: spot.aspect, angle: 0, decoration: { kind } };
  if (spot.region === "sleeve") {
    return { ...base, side: spot.side, x: (middle + maxX) / 2, y: clamp(minY + spot.downCm, minY + height / 2, maxY - height / 2) };
  }
  const y = clamp(minY + spot.downShare * (maxY - minY), minY + height / 2, maxY - height / 2);
  if (spot.region === "collar") return { ...base, x: middle, y: (minY + maxY) / 2 };
  const anchors = pieceAnchors(piece);
  if (anchors.foldX !== undefined) {
    const towards = maxX - anchors.foldX >= anchors.foldX - minX ? 1 : -1, reach = Math.max(maxX - anchors.foldX, anchors.foldX - minX) - width / 2;
    return { ...base, x: anchors.foldX + towards * clamp(spot.acrossCm, -reach, reach), y };
  }
  if (piece.cut === "pair") {
    const centre = anchors.side && anchors.side.x < middle ? maxX : minX, towards = centre === minX ? 1 : -1;
    return { ...base, side: spot.side, x: centre + towards * clamp(Math.abs(spot.acrossCm), width / 2, maxX - minX - width / 2), y };
  }
  return { ...base, x: clamp(middle + spot.acrossCm, minX + width / 2, maxX - width / 2), y };
}
