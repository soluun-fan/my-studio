import type { DistanceField } from "@/types/mannequin";

/** How far off the body's surface cloth rests (m): its own thickness and the air under it. */
const CLEARANCE = 0.005;
/** A point still this much (m) short of it after being pushed out lies wedged between two parts of the body: on a single surface the push falls far less short. */
const WEDGED = 0.001;

/** Wedged cloth is held by friction: pulled further than this (m) in one substep, it slips. */
const SLIPS = 0.005;

/** Distance to the body at the last point looked up, and its slope there (per grid cell). Reused, so looking up makes no garbage. */
const found = { distance: 0, gx: 0, gy: 0, gz: 0 };

/** Looks up a point, blending the grid points around it. False outside the grid. */
function lookUp(points: Float64Array, i: number, { origin, size, cell, values }: DistanceField): boolean {
  const x = (points[i] - origin[0]) / cell, y = (points[i + 1] - origin[1]) / cell, z = (points[i + 2] - origin[2]) / cell;
  const nx = size[0], ny = size[1];
  if (!(x >= 0 && y >= 0 && z >= 0 && x < nx - 1 && y < ny - 1 && z < size[2] - 1)) return false;
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const at = ix + nx * (iy + ny * iz), up = nx, in_ = nx * ny;
  const a = values[at], b = values[at + 1], c = values[at + up], d = values[at + up + 1];
  const e = values[at + in_], f = values[at + in_ + 1], g = values[at + in_ + up], h = values[at + in_ + up + 1];
  const ab = a + (b - a) * fx, cd = c + (d - c) * fx, ef = e + (f - e) * fx, gh = g + (h - g) * fx;
  const low = ab + (cd - ab) * fy, high = ef + (gh - ef) * fy;
  found.distance = low + (high - low) * fz;
  found.gx = ((b - a) * (1 - fy) + (d - c) * fy) * (1 - fz) + ((f - e) * (1 - fy) + (h - g) * fy) * fz;
  found.gy = (cd - ab) * (1 - fz) + (gh - ef) * fz;
  found.gz = high - low;
  return true;
}

/**
 * Moves the cloth point at offset i out of the body until it is the cloth's clearance away. True when it touched. It leaves
 * straight off the surface it lay on (`before`, its last resting place): taut cloth is drawn millimetres into the body each
 * substep, and in an armpit the shortest way out from there is now one side, now the other. Between hand and hip there may be no
 * way out at all: hanging cloth (`canWedge`) stays where it lay there, unless it was pushed to a roomier place or is pulled hard.
 */
export function pushOffBody(points: Float64Array, i: number, field: DistanceField, before = points, canWedge = false): boolean {
  if (!lookUp(points, i, field) || found.distance >= CLEARANCE) return false;
  const depth = CLEARANCE - found.distance;
  let { gx, gy, gz } = found;
  const pulled = Math.abs(points[i] - before[i]) + Math.abs(points[i + 1] - before[i + 1]) + Math.abs(points[i + 2] - before[i + 2]);
  let room = -Infinity;
  if (before !== points && lookUp(before, i, field)) {
    room = found.distance;
    if (room > 0 && room < 2 * CLEARANCE) ({ gx, gy, gz } = found);
  }
  const length = Math.sqrt(gx * gx + gy * gy + gz * gz);
  if (length < 1e-9) return false;
  points[i] += (gx * depth) / length;
  points[i + 1] += (gy * depth) / length;
  points[i + 2] += (gz * depth) / length;
  if (canWedge && pulled < SLIPS && room > 0 && lookUp(points, i, field) && found.distance < CLEARANCE - WEDGED && found.distance <= room) {
    points[i] = before[i]; points[i + 1] = before[i + 1]; points[i + 2] = before[i + 2];
  }
  return true;
}
