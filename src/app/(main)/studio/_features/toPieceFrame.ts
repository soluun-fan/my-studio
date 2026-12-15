import type { PiecePlacement, Point } from "@/types/pattern";

/**
 * A pointer's travel on the sheet (cm) as travel in the piece's own frame, undoing its turn and flip, so a point dragged on a
 * turned or mirrored piece follows the pointer.
 */
export function toPieceFrame(travel: Point, placement: PiecePlacement | undefined): Point {
  if (!placement) return travel;
  const angle = (-placement.rotation * Math.PI) / 180;
  const x = travel.x * Math.cos(angle) - travel.y * Math.sin(angle);
  const y = travel.x * Math.sin(angle) + travel.y * Math.cos(angle);
  return { x: placement.flip ? -x : x, y };
}
