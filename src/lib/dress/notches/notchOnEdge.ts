import { edgeAllowance } from "@/lib/dress/allowance/edgeAllowance";
import { edgePolyline } from "@/lib/dress/pattern/edgePolyline";
import { pointAtDistance } from "@/lib/dress/pattern/pointAtDistance";
import type { DressPiece, Notch } from "@/types/dressPattern";

/** A notch `distance_mm` along `edgeId` from its top end; the normal points out of the piece (into the allowance). */
export function notchOnEdge(piece: DressPiece, edgeId: string, partnerEdgeId: string, distance_mm: number): Notch {
  const { points, reversed } = edgePolyline(piece, edgeId);
  const { point, tangent } = pointAtDistance(points, distance_mm);
  // Outlines run clockwise on screen (y down), so the outward normal of the outline direction is (t.y, −t.x).
  const forward = reversed ? { x: -tangent.x, y: -tangent.y } : tangent;
  const kind = piece.outline.find((segment) => segment.edgeId === edgeId)?.edge ?? "seam";
  return {
    pieceId: piece.id,
    edgeId,
    partnerEdgeId,
    distance_mm,
    at: point,
    normal: { x: forward.y, y: -forward.x },
    allowance_mm: edgeAllowance(kind, piece.hemAllowance),
  };
}
