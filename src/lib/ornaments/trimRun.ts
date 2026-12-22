import { walkedOutline } from "@/lib/garment/walkedOutline";
import type { GarmentPiece, PieceEdge } from "@/types/garment";
import type { Point } from "@/types/pattern";

/** The signed area of a closed line: its sign tells which way round it is walked. */
const areaOf = (points: readonly Point[]) => points.reduce((sum, p, k) => { const q = points[(k + 1) % points.length]; return sum + p.x * q.y - q.x * p.y; }, 0) / 2;

/**
 * Edges of a 3D piece run together as its outline walks them (m), with `outward`: the side (1 right, −1 left of the walk) away from the
 * piece, and `turn`, the sign of the piece's own outline, for anything laid on it to be walked the same way round. Undefined when an
 * edge is missing.
 */
export function trimRun(base: GarmentPiece, names: readonly string[]): { edges: PieceEdge[]; points: Point[]; outward: 1 | -1; turn: 1 | -1 } | undefined {
  const edges = names.map((name) => base.edges.find((edge) => edge.name === name));
  if (edges.some((edge) => !edge)) return undefined;
  const found = edges as PieceEdge[];
  const points = found.flatMap((edge, k) => { const walked = edge.isBackwards ? edge.points.slice().reverse() : edge.points; return k ? walked.slice(1) : walked; });
  // Walked anticlockwise (a positive area), a piece lies to the left of its edges: away from it is to the right.
  const turn = areaOf(walkedOutline(base.edges).slice(0, -1)) > 0 ? 1 : -1;
  return { edges: found, points, outward: turn, turn };
}
