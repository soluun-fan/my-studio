import type { DrapeState } from "@/types/drape";
import type { GarmentDesign } from "@/types/garment";
import type { TackChain } from "@/types/layers";
import { joinTackChains } from "@/lib/drape/joinTackChains";
import type { CutGarment } from "./cutGarment";

/** An end hangs this far (m) out from the belt's face, over the cloth below it. */
const OUT_M = 0.006;
/** Laid leaning out this much (m per m down), clear of the skirt flaring below the belt; it falls onto it. */
const FLARE = 0.3;
/** Ends side by side start this far (m) apart at the knot: tied to one point of the belt, two corners were held through each other. */
const APART_M = 0.03;
/** An end already within this (m) of its knot hangs where it is (the cloth cut finer, or the pattern edited live). */
const IN_PLACE_M = 0.03;

type Vector = [number, number, number];

/**
 * The ends of a sash (`Placement.hangsFrom`) tacked by their top edge to the lower edge of the belt at its knot, which the belt carries
 * (`wrapBelt`): laid hanging straight down from there, their face outwards, unless they already hang there. The tacks join the state's own.
 */
export function hangSashEnds(design: GarmentDesign, { panels }: CutGarment, state: DrapeState): void {
  const p = state.positions, at = (v: number): Vector => [p[v * 3], p[v * 3 + 1], p[v * 3 + 2]];
  const tacked: [number, number][] = [];
  design.pieces.forEach(({ placement: { hangsFrom } }, k) => {
    if (!hangsFrom) return;
    const b = design.pieces.findIndex(({ key }) => key === hangsFrom.piece);
    if (b < 0) return;
    const belt = panels[b], end = panels[k], xs = belt.points.map(({ x }) => x), lowest = Math.max(...belt.points.map(({ y }) => y));
    const [left, length] = [Math.min(...xs), Math.max(...xs) - Math.min(...xs)];
    const edge = belt.points.flatMap(({ x, y }, local) => (Math.abs(y - lowest) < 1e-6 ? [{ along: (x - left) / length, v: belt.particleOf[local] }] : []));
    const width = Math.max(...end.points.map(({ x }) => x)), top = Math.min(...end.points.map(({ y }) => y));
    const start = hangsFrom.along + (hangsFrom.beside * (width + APART_M)) / length;
    const nearest = (along: number) => edge.reduce((best, spot) => (Math.abs(spot.along - along) < Math.abs(best.along - along) ? spot : best)).v;
    // Down the belt's way at the knot, and out from its face.
    const [from, to] = [at(nearest(start)), at(nearest(start + width / length))];
    const right: Vector = [to[0] - from[0], 0, to[2] - from[2]], size = Math.hypot(right[0], right[2]) || 1;
    right[0] /= size; right[2] /= size;
    const out: Vector = [right[2], 0, -right[0]], middle = [0, 2].map((axis) => edge.reduce((sum, { v }) => sum + p[v * 3 + axis], 0) / edge.length);
    const flip = out[0] * (from[0] - middle[0]) + out[2] * (from[2] - middle[1]) < 0 ? -1 : 1;
    out[0] *= flip; out[2] *= flip;
    const corner = end.points.findIndex(({ x, y }) => x === 0 && y === top);
    const isInPlace = Math.hypot(...at(end.particleOf[corner]).map((value, axis) => value - from[axis])) < IN_PLACE_M;
    // Its triangles face outwards (contact keeps an outer piece on its face's side): a triangle's face is its pattern winding × (right × down).
    const [a, c] = [end.triangles[0], end.triangles[1]], [pa, pc] = [end.points[a], end.points[c]], second = end.points[end.triangles[2]];
    const facing = (pc.x - pa.x) * (second.y - pa.y) - (pc.y - pa.y) * (second.x - pa.x), mirror = (facing > 0 ? 1 : -1) * flip;
    end.points.forEach(({ x, y }, local) => {
      const v = end.particleOf[local];
      if (Math.abs(y - top) < 1e-6) tacked.push([v, nearest(start + x / length)]);
      if (isInPlace) return;
      for (let axis = 0; axis < 3; axis++) p[v * 3 + axis] = from[axis] + right[axis] * x * mirror + out[axis] * (OUT_M + (y - top) * FLARE) - (axis === 1 ? y - top : 0);
      state.previous.set(p.subarray(v * 3, v * 3 + 3), v * 3);
    });
  });
  if (!tacked.length) return;
  const knots: TackChain = {
    a: Uint32Array.from(tacked, ([v]) => v), b: Int32Array.from(tacked, ([, u]) => u), target: new Float64Array(tacked.length * 3),
    isAvatar: new Uint8Array(tacked.length), isSet: new Uint8Array(tacked.length).fill(1), strength: new Float32Array(tacked.length).fill(1),
  };
  state.tacks = joinTackChains(state.tacks, knots);
}

