import type { TorsoProfile } from "@/types/garment3d";
import { torsoEllipseAt } from "./torsoEllipseAt";

const STEP = 0.0005;

/**
 * `count + 1` heights from `topY` down to the hem, spaced evenly by distance along the body surface rather than by
 * height, so the nearly flat shoulder slope gets as many rows as the side of the body (y descending).
 */
export function torsoRowYs(profile: TorsoProfile, count: number, topY: number): number[] {
  const ys = [topY];
  const along = [0];
  let previous = torsoEllipseAt(profile, topY);
  for (let y = topY - STEP; y > profile.hemY; y -= STEP) {
    const ellipse = torsoEllipseAt(profile, y);
    const change = Math.max(Math.abs(ellipse.a - previous.a), Math.abs(ellipse.b - previous.b));
    along.push(along[along.length - 1] + Math.hypot(STEP, change));
    ys.push(y);
    previous = ellipse;
  }
  const last = torsoEllipseAt(profile, profile.hemY);
  along.push(along[along.length - 1] + Math.hypot(ys[ys.length - 1] - profile.hemY, Math.max(Math.abs(last.a - previous.a), Math.abs(last.b - previous.b))));
  ys.push(profile.hemY);

  const total = along[along.length - 1];
  const rows: number[] = [];
  let index = 1;
  for (let row = 0; row <= count; row++) {
    const target = (total * row) / count;
    while (index < along.length - 1 && along[index] < target) index++;
    const span = along[index] - along[index - 1] || 1;
    const t = Math.min(1, Math.max(0, (target - along[index - 1]) / span));
    rows.push(ys[index - 1] + (ys[index] - ys[index - 1]) * t);
  }
  rows[0] = topY;
  rows[count] = profile.hemY;
  return rows;
}
