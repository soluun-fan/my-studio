import { Vector3 } from "three";
import type { ShownPiece, Vec3 } from "@/types/shaping";
import { piecePoints } from "./piecePoints";

/** The strip of a sleeve just above its end (m of cloth), and the strip above that: the way from one to the other is the way it hangs. */
const END = 0.03, ABOVE = 0.09;

/** The way a sleeve (or its cuff) hangs at its end, along the arm in whatever pose: read off the cloth, straight down when unclear. */
export function sleeveHang(sleeve: ShownPiece): Vec3 {
  const points = piecePoints(sleeve), up = points.map((_, i) => sleeve.uv[i * 2 + 1]);
  const lowest = up.reduce((low, value) => Math.min(low, value), Infinity);
  const middle = (from: number, to: number) => {
    const strip = points.filter((_, i) => up[i] - lowest >= from && up[i] - lowest <= to);
    return strip.reduce((sum, point) => sum.add(new Vector3(...point)), new Vector3()).divideScalar(strip.length || 1);
  };
  const way = middle(0, END).sub(middle(END, ABOVE));
  return way.lengthSq() > 1e-6 ? (way.normalize().toArray() as Vec3) : [0, -1, 0];
}
