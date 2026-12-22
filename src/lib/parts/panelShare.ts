import type { PartCut } from "@/types/addedPart";
import type { Point } from "@/types/pattern";
import { partDepthAt } from "./partDepthAt";

/**
 * Where a point (m) of a part's flat panel lies on it: 0 … 1 along it, and 0 (sewn edge) … 1 (free edge) down it; the inverse of
 * `partOutlinePoint`. `from`, `to`: the share of the ring the panel runs over, for a part not as deep all round (a sailor collar).
 */
export function panelShare(cut: Pick<PartCut, "sewn" | "depth" | "radius" | "sailor">, { x, y }: Point, from = 0, to = 1): { along: number; down: number } {
  const { sewn, radius } = cut;
  const held = (value: number) => Math.min(1, Math.max(0, value));
  const [px, py] = [x * 100, y * 100];
  const along = held(radius === null ? px / sewn : (Math.atan2(px, py + radius) * radius) / sewn + 0.5);
  const depth = cut.sailor ? partDepthAt(cut, from + (to - from) * along) : cut.depth;
  return { along, down: held(radius === null ? py / depth : (Math.hypot(px, py + radius) - radius) / depth) };
}
