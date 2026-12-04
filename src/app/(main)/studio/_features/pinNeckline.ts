import type { Vector3 } from "three";
import { projectBodyCollision } from "@/lib/cloth/projectBodyCollision";
import type { ClothPatch, ClothState } from "@/types/cloth";
import type { TorsoProfile } from "@/types/garment3d";
import { ellipseDepth } from "./ellipseDepth";
import { torsoEllipseAt } from "./torsoEllipseAt";

/** Rows below the neckline that stay held: the B-spline binding of a neckline vertex reaches two cage rows down. */
const HELD_BELOW = 1.5;

/** Neckline height at angle theta (theta = 0 front, as torsoPoint), interpolated between the nearest seam points. */
function necklineYAt(seam: { theta: number; y: number }[], theta: number): number {
  let best = 0;
  let second = 1;
  const gap = (point: { theta: number }) => Math.abs(Math.atan2(Math.sin(point.theta - theta), Math.cos(point.theta - theta)));
  seam.forEach((point, index) => {
    if (gap(point) < gap(seam[best])) { second = best; best = index; } else if (index !== best && gap(point) < gap(seam[second])) second = index;
  });
  const total = gap(seam[best]) + gap(seam[second]) || 1;
  return seam[best].y + (seam[second].y - seam[best].y) * (gap(seam[best]) / total);
}

/**
 * Holds the cage still round the neckline, as the stretched neckband holds a real tee: every cage point above the
 * sewn neckline (open neck hole, not cloth) and the rows just below it. Otherwise the front neckline would sag away from
 * the band under its own weight. Held points are first set clear of the dress form, since they no longer collide.
 */
export function pinNeckline(state: ClothState, patch: ClothPatch, rowYs: number[], seamPoints: Vector3[], profile: TorsoProfile, body?: TorsoProfile) {
  const seam = seamPoints.map((point) => {
    const ellipse = torsoEllipseAt(profile, point.y);
    return { theta: Math.atan2(point.x / ellipse.a, point.z / ellipseDepth(ellipse, point.z)), y: point.y };
  });
  for (let column = 0; column < patch.columns; column++) {
    const necklineY = necklineYAt(seam, (column / patch.columns) * Math.PI * 2);
    let necklineRow = 0;
    while (necklineRow < patch.rows && rowYs[necklineRow + 1] > necklineY) necklineRow++;
    const span = rowYs[necklineRow] - (rowYs[necklineRow + 1] ?? rowYs[necklineRow]);
    const fraction = span > 1e-9 ? (rowYs[necklineRow] - necklineY) / span : 0;
    const lastHeld = Math.min(patch.rows, Math.floor(necklineRow + fraction + HELD_BELOW));
    for (let row = 0; row <= lastHeld; row++) {
      const vertex = patch.start + row * patch.columns + column;
      if (body) projectBodyCollision(state.positions, vertex * 3, body);
      state.inverseMass[vertex] = 0;
    }
  }
}
