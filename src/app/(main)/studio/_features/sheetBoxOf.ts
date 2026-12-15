import { CANVAS_GAP_CM } from "@/lib/constants";
import type { DraftedPattern, PieceLayout } from "@/types/pattern";
import { pieceCentre } from "./pieceCentre";

/** The sheet the 2D window shows (cm): the drafted layout, grown to take in every piece where it was moved or turned. */
export function sheetBoxOf(pattern: DraftedPattern, layout: PieceLayout) {
  let minX = 0, minY = 0, maxX = pattern.width, maxY = pattern.height;
  for (const piece of pattern.pieces) {
    const placement = layout[piece.id];
    if (!placement) continue;
    const centre = pieceCentre(piece);
    const halfW = (piece.bounds.maxX - piece.bounds.minX) / 2, halfH = (piece.bounds.maxY - piece.bounds.minY) / 2;
    const angle = (placement.rotation * Math.PI) / 180;
    // The turned piece's box, round its moved centre.
    const reachX = Math.abs(halfW * Math.cos(angle)) + Math.abs(halfH * Math.sin(angle));
    const reachY = Math.abs(halfW * Math.sin(angle)) + Math.abs(halfH * Math.cos(angle));
    const x = centre.x + placement.x, y = centre.y + placement.y;
    minX = Math.min(minX, x - reachX - CANVAS_GAP_CM); maxX = Math.max(maxX, x + reachX + CANVAS_GAP_CM);
    minY = Math.min(minY, y - reachY - CANVAS_GAP_CM); maxY = Math.max(maxY, y + reachY + CANVAS_GAP_CM);
  }
  return { minX, minY, width: maxX - minX, height: maxY - minY };
}
