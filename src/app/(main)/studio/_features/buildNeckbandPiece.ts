import { Vector3 } from "three";
import type { Ellipse, PatternLine, PieceGrid } from "@/types/garment3d";

const COLUMNS = 180;
const ROWS = 4;
const LINE_LIFT = 0.002;
/** How far the band may lean in toward the neck, as a share of its width (a stretched rib band hugs the neck). */
const MAX_LEAN = 0.75;
const SMOOTHING_PASSES = 8;

/** Evenly spaced points (by length) around a closed loop; the first point is repeated at the end. */
const resampleLoop = (loop: Vector3[], count: number) => {
  const closed = [...loop, loop[0]];
  const lengths = [0];
  for (let i = 1; i < closed.length; i++) lengths.push(lengths[i - 1] + closed[i].distanceTo(closed[i - 1]));
  const total = lengths[lengths.length - 1];
  return Array.from({ length: count + 1 }, (_, i) => {
    const target = (i / count) * total;
    const index = Math.max(1, lengths.findIndex((length) => length >= target));
    const span = lengths[index] - lengths[index - 1] || 1;
    return closed[index - 1].clone().lerp(closed[index], (target - lengths[index - 1]) / span);
  });
};

/**
 * Where the band's top edge goes: from each seam point the band leans toward a round ring about the neck (the
 * stretched rib pulls the neckline round), climbing at full band width. The edge is then smoothed so it reads as one
 * clean curve, with no kinks where the neckline drops steeply into the front scoop.
 */
function bandTops(seam: Vector3[], neck: Ellipse, width: number): Vector3[] {
  const loop = seam.slice(0, -1).map((point) => {
    const theta = Math.atan2(point.x, point.z);
    const towardNeck = new Vector3(neck.a * Math.sin(theta) - point.x, 0, neck.b * Math.cos(theta) - point.z);
    const lean = Math.min(towardNeck.length(), MAX_LEAN * width);
    if (towardNeck.lengthSq() > 1e-12) towardNeck.setLength(lean);
    return point.clone().add(towardNeck).setY(point.y + Math.sqrt(width * width - lean * lean));
  });
  for (let pass = 0; pass < SMOOTHING_PASSES; pass++) {
    const previous = loop.map((point) => point.clone());
    loop.forEach((point, i) => {
      const before = previous[(i - 1 + loop.length) % loop.length];
      const after = previous[(i + 1) % loop.length];
      point.lerp(before.clone().add(after).multiplyScalar(0.5), 0.5);
    });
  }
  return [...loop, loop[0].clone()];
}

/**
 * Rib neckband. Sewn: a strip of the finished band width standing on the panels' neckline (`seamLoop`, starting at
 * centre back, where the band is joined), leaning in toward a round ring about the neck. Flat: the folded band as
 * drafted (85% of the neckline, so it is shorter than the edge it is stretched onto), centre front in the middle.
 */
export function buildNeckbandPiece(seamLoop: Vector3[], bandLength: number, width: number, flatCentre: Vector3, neck: Ellipse) {
  const seam = resampleLoop(seamLoop, COLUMNS).map((point) => new Vector3(point.x * 1.004, point.y, point.z * 1.004));
  const tops = bandTops(seam, neck, width);
  const toFlat = (share: number, rise: number, lift = 0) =>
    new Vector3(flatCentre.x + bandLength / 2 - share * bandLength, flatCentre.y + rise, flatCentre.z + lift);

  const grid: PieceGrid = { wrapped: [], flat: [], uv: [], flip: true };
  for (let row = 0; row <= ROWS; row++) {
    const t = row / ROWS;
    grid.wrapped.push(
      seam.map((point, column) => {
        const outward = new Vector3(point.x, 0, point.z).normalize();
        // The folded rib is a little fuller in the middle of its width.
        return point.clone().lerp(tops[column], t).addScaledVector(outward, Math.sin(t * Math.PI) * 0.0025);
      }),
    );
    grid.flat.push(seam.map((_, column) => toFlat(column / COLUMNS, width * t)));
    grid.uv.push(seam.map((_, column): [number, number] => [(column / COLUMNS) * bandLength, width * t]));
  }

  const corners: [number, number][] = [[0, 0], [1, 0], [1, width], [0, width], [0, 0]];
  const lines: PatternLine[] = [{ points: corners.map(([share, rise]) => toFlat(share, rise, LINE_LIFT)), isCut: false }];
  return { grid, lines };
}
