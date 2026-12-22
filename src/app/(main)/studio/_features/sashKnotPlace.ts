import type { BufferGeometry } from "three";
import type { SashFolds, SashKnotPlace } from "@/types/sashFolds";

/** The knot sits a little forward of the wearer's left side (`KNOT_ALONG` 0.32 round from the back, D-71): this far (rad) ahead of the side. */
const FORWARD_OF_SIDE = 0.07 * 2 * Math.PI;
/** A sash not yet laid round anything (the live cloth before its first frame) is no wider than this (m). */
const LAID_M = 0.05;
/** The knot stands this far (m) out of the sash's face. */
const STAND_OFF = 0.004;

/**
 * Where a draped sash (`geometry`, world m, facing +z, the wearer's left on +x) is tied: the point of its outside furthest towards the
 * knot's side (`turn` rad from the wearer's left towards the front: π/2 is the centre front, where a buckle sits), at the height of its middle, with the way out from the body and the way round there (so that round, up and out turn as x, y and z do). Null before it is laid round anything.
 */
export function sashKnotPlace(geometry: BufferGeometry, folds: SashFolds, turn: number = FORWARD_OF_SIDE): SashKnotPlace | null {
  const position = geometry.getAttribute("position");
  const count = Math.min((geometry.userData as { count?: number }).count ?? position.count, position.count);
  if (count === 0) return null;
  let [cx, cy, cz] = [0, 0, 0];
  for (let k = 0; k < count; k++) { cx += position.getX(k); cy += position.getY(k); cz += position.getZ(k); }
  [cx, cy, cz] = [cx / count, cy / count, cz / count];
  const [dx, dz] = [Math.cos(turn), Math.sin(turn)];
  let best = -Infinity, reach = 0;
  for (let k = 0; k < count; k++) {
    const toward = (position.getX(k) - cx) * dx + (position.getZ(k) - cz) * dz;
    if (toward > best) [best, reach] = [toward, Math.hypot(position.getX(k) - cx, position.getZ(k) - cz)];
  }
  if (reach < LAID_M) return null;
  const out: [number, number, number] = [dx, 0, dz], radius = Math.max(best, reach * 0.98) + STAND_OFF;
  return { at: [cx + dx * radius, cy, cz + dz * radius], out, along: [dz, 0, -dx], width: folds.to - folds.from };
}
