import type { BufferGeometry } from "three";
import type { DeelKnotSpot } from "@/lib/deel/deelKnotSpots";

/** A knot on the cloth by the vertices it rides on: where it sits and where its loop ends (indices into the piece's mesh). */
export type KnotVertices = { at: number; loopTo: number; isLong: boolean };

/**
 * The knots placed on a draped piece: each on the vertex whose place on the flat piece (its texture layout, `panelUv`: u = ±x,
 * v = −y) is nearest, so they ride on the cloth as it hangs (draped or live: the layout never moves) and never move it. The layout's u
 * runs either way round (the cloth's face): the way that lands the knots nearer the cloth is taken. Empty without a layout.
 */
export function knotVertices(geometry: BufferGeometry, spots: DeelKnotSpot[]): KnotVertices[] {
  const uv = geometry.getAttribute("uv");
  if (!uv || spots.length === 0) return [];
  const count = Math.min((geometry.userData as { count?: number }).count ?? uv.count, uv.count);
  const nearest = (u: number, v: number) => {
    let best = -1, bestGap = Infinity;
    for (let k = 0; k < count; k++) {
      const gap = (uv.getX(k) - u) ** 2 + (uv.getY(k) - v) ** 2;
      if (gap < bestGap) { best = k; bestGap = gap; }
    }
    return { index: best, gap: Math.sqrt(bestGap) };
  };
  const landed = (face: number) => spots.map(({ at, loopTo }) => ({ at: nearest(at.x * face, -at.y), loopTo: nearest(loopTo.x * face, -loopTo.y) }));
  const sum = (places: ReturnType<typeof landed>) => places.reduce((total, { at, loopTo }) => total + at.gap + loopTo.gap, 0);
  const one = landed(1), other = landed(-1), places = sum(one) <= sum(other) ? one : other;
  return places.flatMap(({ at, loopTo }, k) => (at.index < 0 ? [] : [{ at: at.index, loopTo: loopTo.index, isLong: spots[k].name === "shoulder" }]));
}
