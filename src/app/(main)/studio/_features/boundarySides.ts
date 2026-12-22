import type { ShownPiece, Vec3 } from "@/types/shaping";
import { piecePoints } from "./piecePoints";

type End = { i: number; at: Vec3 };

/** The sides along a piece's own edges: triangle sides no other triangle shares, each as its two points. */
export function boundarySides(piece: ShownPiece): [End, End][] {
  const { index } = piece, sides = new Map<string, [number, number]>();
  for (let t = 0; t < index.length; t += 3) {
    for (const [a, b] of [[index[t], index[t + 1]], [index[t + 1], index[t + 2]], [index[t + 2], index[t]]]) {
      const side = a < b ? `${a} ${b}` : `${b} ${a}`;
      if (!sides.delete(side)) sides.set(side, [a, b]);
    }
  }
  const all = piecePoints(piece);
  return [...sides.values()].map(([a, b]) => [{ i: a, at: all[a] }, { i: b, at: all[b] }]);
}
