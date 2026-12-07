import type { Ellipse, TorsoProfile } from "@/types/garment3d";
import { torsoPoint } from "@/app/(main)/studio/_features/torsoPoint";
import { torsoPointOn } from "@/app/(main)/studio/_features/torsoPointOn";

const ANGLE_STEP = 0.01;
const HEIGHT_STEP = 0.002;
/** Newton steps toward the surface point nearest the cloth point, round the body at its height. */
const REFINE = 3;

/**
 * Collision where the mannequin's relief (bust, shoulder blades) shapes the surface. Relief pushes the surface out
 * sideways as well, so the angle read from the point's position is only a first guess: it is refined to the nearest
 * surface point round the body at the point's height. The point is then measured along that surface's true normal (from
 * its tangents) and pushed out to `clearance` if closer. The cross-section's normal would push sideways off the top of
 * the bust, walking cloth down it. `ellipse` is the body's cross-section at the point's height.
 */
export function pushOffRelief(positions: Float64Array | Float32Array, i: number, body: TorsoProfile, ellipse: Ellipse, guess: number, clearance: number): boolean {
  const x = positions[i], y = positions[i + 1], z = positions[i + 2];
  let theta = guess;
  let surface = torsoPointOn(body, ellipse, theta, y), around = [0, 0, 0];
  for (let step = 0; step <= REFINE; step++) {
    const [ax, , az] = torsoPointOn(body, ellipse, theta + ANGLE_STEP, y);
    const [bx, , bz] = torsoPointOn(body, ellipse, theta - ANGLE_STEP, y);
    around = [ax - bx, 0, az - bz];
    if (step === REFINE) break;
    const squared = around[0] ** 2 + around[2] ** 2;
    if (squared < 1e-14) break;
    theta += (2 * ANGLE_STEP * ((x - surface[0]) * around[0] + (z - surface[2]) * around[2])) / squared;
    surface = torsoPointOn(body, ellipse, theta, y);
  }
  const [sx, sy, sz] = surface;
  const [ux, uy, uz] = torsoPoint(body, theta, y + HEIGHT_STEP);
  const [dx, dy, dz] = torsoPoint(body, theta, y - HEIGHT_STEP);
  const up = [ux - dx, uy - dy, uz - dz];
  let nx = around[1] * up[2] - around[2] * up[1], ny = around[2] * up[0] - around[0] * up[2], nz = around[0] * up[1] - around[1] * up[0];
  // Outward: away from the body's axis.
  if (nx * sx + nz * sz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const length = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
  nx /= length; ny /= length; nz /= length;
  const distance = (x - sx) * nx + (y - sy) * ny + (z - sz) * nz;
  if (distance >= clearance) return false;
  const push = clearance - distance;
  positions[i] = x + nx * push;
  positions[i + 1] = y + ny * push;
  positions[i + 2] = z + nz * push;
  return true;
}
