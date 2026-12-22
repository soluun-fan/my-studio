import type { TautBelt } from "@/types/belt3d";
import type { GarmentDesign } from "@/types/garment";
import type { CutGarment } from "./cutGarment";

/** The belts tied over a sewn garment (`Placement.isOver`) as the solver holds them, or none. */
export function tautBelts(design: GarmentDesign, { panels }: CutGarment): TautBelt[] | undefined {
  const belts = design.pieces.flatMap(({ key, placement, elasticLength }, k): TautBelt[] => {
    if (!placement.isOver) return [];
    const { points, particleOf } = panels[k], xs = points.map(({ x }) => x), ys = points.map(({ y }) => y);
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const half = (bottom - top) / 2, middleY = placement.y + half;
    const under: number[] = [], tied: number[] = [];
    design.pieces.forEach((other, o) => {
      if (other.placement.round !== "trunk") return;
      panels[o].points.forEach(({ y }, local) => {
        under.push(panels[o].particleOf[local]);
        // Where it was cut to lie on the body (m up): the cloth cut to lie behind the belt is what it ties, and is where the belt stays.
        if (Math.abs(other.placement.y - (y - other.placement.at.y) - middleY) < half) tied.push(panels[o].particleOf[local]);
      });
    });
    if (!tied.length) return [];
    return [{
      key,
      points: particleOf, along: Float64Array.from(xs, (x) => (x - left) / (right - left)), up: Float64Array.from(ys, (y) => (bottom + top) / 2 - y),
      under: Uint32Array.from(new Set(under)), tied: Uint32Array.from(new Set(tied)), half, longest: elasticLength ?? right - left, reach: new Float64Array(0),
    }];
  });
  return belts.length ? belts : undefined;
}
