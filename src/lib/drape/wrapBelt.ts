import { convexHull } from "@/lib/body/convexHull";
import type { TautBelt } from "@/types/belt3d";

/** The belt lies this far (m) off the cloth it ties: just over the contact distance, so nothing starts pressed through it. */
const OFF_CLOTH_M = 0.005;
/** Its shape is taken at rows this far apart (m), each from the cloth this near it (m), so a broad belt follows the waist's slope. */
const ROW_M = 0.01, NEAR_ROW_M = 0.015;
/** Directions round the body its reach is kept for. */
const TURNS = 96;
/** Share of a change in the cloth it takes up each time: it follows, without shaking. */
const FOLLOWS = 0.15;
/** It is pulled tight no faster than this each time (m), so the gathers under it fold instead of being cut through. */
const TIGHTENS_M = 0.0003;

/** How far from (cx, cz) the hull goes towards each turn, from the back (−z) round by +x. */
function reachOf(hull: [number, number][], cx: number, cz: number): Float64Array {
  return Float64Array.from({ length: TURNS }, (_, turn) => {
    const angle = Math.PI - (turn / TURNS) * 2 * Math.PI, dx = Math.sin(angle), dz = Math.cos(angle);
    let far = 0;
    hull.forEach(([ax, az], k) => {
      const [bx, bz] = hull[(k + 1) % hull.length], ex = bx - ax, ez = bz - az, cross = dx * ez - dz * ex;
      if (Math.abs(cross) < 1e-12) return;
      const s = ((ax - cx) * dz - (az - cz) * dx) / cross, out = ((ax - cx) * ez - (az - cz) * ex) / cross;
      if (s >= -1e-9 && s <= 1 + 1e-9) far = Math.max(far, out);
    });
    return far;
  });
}

/** Moves a taut belt's particles onto the way it takes round the cloth as that lies now (`TautBelt`). */
export function wrapBelt(p: Float64Array, belt: TautBelt): void {
  const { points, along, up, out, under, tied, half, longest } = belt;
  let y = 0;
  for (const v of tied) y += p[v * 3 + 1] / tied.length;
  const rows = Math.max(2, Math.round((2 * half) / ROW_M) + 1), step = (2 * half) / (rows - 1);
  const near: number[][] = Array.from({ length: rows }, () => []), all: number[] = [];
  for (const v of under) {
    const at = p[v * 3 + 1] - y + half;
    if (at < -NEAR_ROW_M || at > 2 * half + NEAR_ROW_M) continue;
    all.push(p[v * 3], p[v * 3 + 2]);
    for (let r = Math.max(0, Math.ceil((at - NEAR_ROW_M) / step)); r < rows && r * step <= at + NEAR_ROW_M; r++) near[r].push(p[v * 3], p[v * 3 + 2]);
  }
  const whole = convexHull(all);
  if (whole.length < 3) return;
  const xs = whole.map(([x]) => x), zs = whole.map(([, z]) => z);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
  const isFirst = belt.reach.length === 0;
  if (isFirst) belt.reach = new Float64Array(rows * TURNS);
  const { reach } = belt, spot = (row: number, turn: number) => {
    const angle = Math.PI - (turn / TURNS) * 2 * Math.PI, out = reach[row * TURNS + (turn % TURNS)];
    return [Math.sin(angle) * out, Math.cos(angle) * out];
  };
  near.forEach((flat, row) => {
    const hull = convexHull(flat), own = reachOf(hull.length < 3 ? whole : hull, cx, cz);
    const round = hull.length < 3 ? 0 : hull.reduce((sum, [ax, az], k) => { const [bx, bz] = hull[(k + 1) % hull.length]; return sum + Math.hypot(bx - ax, bz - az); }, 0);
    const press = !isFirst && round > longest ? longest / round : 1;
    own.forEach((out, turn) => { const now = out * press + OFF_CLOTH_M, i = row * TURNS + turn; reach[i] = isFirst ? now : reach[i] + Math.max(-TIGHTENS_M, (now - reach[i]) * FOLLOWS); });
  });
  // How far along the belt each turn comes, on its middle row, so its cloth is spread evenly.
  const middle = rows >> 1, walked = [0];
  for (let turn = 1; turn <= TURNS; turn++) { const [ax, az] = spot(middle, turn - 1), [bx, bz] = spot(middle, turn); walked.push(walked[turn - 1] + Math.hypot(bx - ax, bz - az)); }
  points.forEach((v, k) => {
    const far = along[k] * walked[TURNS];
    let turn = 0;
    while (turn < TURNS - 1 && walked[turn + 1] < far) turn++;
    const t = (far - walked[turn]) / (walked[turn + 1] - walked[turn]), at = Math.min(rows - 1, Math.max(0, (up[k] + half) / step)), row = Math.min(rows - 2, Math.floor(at)), s = at - row;
    const [a, b, c, d] = [spot(row, turn), spot(row, turn + 1), spot(row + 1, turn), spot(row + 1, turn + 1)];
    const mix = (axis: number) => (a[axis] * (1 - t) + b[axis] * t) * (1 - s) + (c[axis] * (1 - t) + d[axis] * t) * s;
    const [x, z] = [mix(0), mix(1)], further = ((out ? out[k] : 0) + (belt.loose ?? 0)) / (Math.hypot(x, z) || 1);
    p[v * 3] = cx + x * (1 + further); p[v * 3 + 1] = y + up[k]; p[v * 3 + 2] = cz + z * (1 + further);
  });
}
