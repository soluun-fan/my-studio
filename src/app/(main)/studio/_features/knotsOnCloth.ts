import type { BufferGeometry } from "three";
import type { DeelKnotSpot } from "@/lib/deel/deelKnotSpots";

type Triple = [number, number, number];
/** A knot on the cloth as it hangs (m, world): where it sits, the cloth's normal there, and where its loop ends. */
export type KnotOnCloth = { at: Triple; normal: Triple; loopTo: Triple };

/**
 * The knots placed on a draped piece: each at the point of the cloth whose place on the flat piece (its texture layout, `panelUv`:
 * u = ±x, v = −y) is nearest, so they ride on the cloth as it hangs and never move it. The layout's u runs either way round
 * (the cloth's face): the way that lands the knots nearer the cloth is taken. Empty without a layout.
 */
export function knotsOnCloth(geometry: BufferGeometry, spots: DeelKnotSpot[]): KnotOnCloth[] {
  const uv = geometry.getAttribute("uv"), position = geometry.getAttribute("position"), normal = geometry.getAttribute("normal");
  if (!uv || !position || !normal || spots.length === 0) return [];
  const count = (geometry.userData as { count?: number }).count ?? uv.count;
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
  const triple = (attribute: typeof position, k: number): Triple => [attribute.getX(k), attribute.getY(k), attribute.getZ(k)];
  return places.filter(({ at }) => at.index >= 0).map(({ at, loopTo }) => ({ at: triple(position, at.index), normal: triple(normal, at.index), loopTo: triple(position, loopTo.index) }));
}
