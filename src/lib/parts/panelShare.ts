import type { PartCut } from "@/types/addedPart";
import type { Point } from "@/types/pattern";

/** Where a point (m) of a part's flat panel lies on it: 0 … 1 along it, and 0 (sewn edge) … 1 (free edge) down it; the inverse of `partOutlinePoint`. */
export function panelShare({ sewn, depth, radius }: Pick<PartCut, "sewn" | "depth" | "radius">, { x, y }: Point): { along: number; down: number } {
  const held = (value: number) => Math.min(1, Math.max(0, value));
  const [px, py] = [x * 100, y * 100];
  if (radius === null) return { along: held(px / sewn), down: held(py / depth) };
  return { along: held((Math.atan2(px, py + radius) * radius) / sewn + 0.5), down: held((Math.hypot(px, py + radius) - radius) / depth) };
}
