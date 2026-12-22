import type { ShownPiece, Vec3 } from "@/types/shaping";
import { boundarySides } from "./boundarySides";

/** The points along a piece's own edges, and how high each is in the pattern (m). */
export function outlinePoints(piece: ShownPiece): { points: Vec3[]; up: number[] } {
  const onEdge = [...new Map(boundarySides(piece).flat().map(({ i, at }) => [i, at]))];
  return { points: onEdge.map(([, at]) => at), up: onEdge.map(([i]) => piece.uv[i * 2 + 1]) };
}
