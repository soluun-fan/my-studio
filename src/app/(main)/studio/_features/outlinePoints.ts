import type { ShownPiece, Vec3 } from "@/types/shaping";
import { piecePoints } from "./piecePoints";

/** The points along a piece's own edges (triangle sides no other triangle shares), and how high each is in the pattern (m). */
export function outlinePoints(piece: ShownPiece): { points: Vec3[]; up: number[] } {
  const { index, uv } = piece, sides = new Map<string, [number, number]>();
  for (let t = 0; t < index.length; t += 3) {
    for (const [a, b] of [[index[t], index[t + 1]], [index[t + 1], index[t + 2]], [index[t + 2], index[t]]]) {
      const side = a < b ? `${a} ${b}` : `${b} ${a}`;
      if (!sides.delete(side)) sides.set(side, [a, b]);
    }
  }
  const all = piecePoints(piece), onEdge = [...new Set([...sides.values()].flat())];
  return { points: onEdge.map((i) => all[i]), up: onEdge.map((i) => uv[i * 2 + 1]) };
}
