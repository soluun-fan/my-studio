import type { DistanceField } from "@/types/mannequin";

/** How far off the body's surface cloth rests (m): its own thickness and the air under it. */
const CLEARANCE = 0.005;

/**
 * Moves the cloth point at offset i out of the body, straight along the shortest way to its surface, until it is the
 * cloth's clearance away. True when it touched. The distance and its slope are blended from the grid points around it.
 */
export function pushOffBody(points: Float64Array, i: number, { origin, size, cell, values }: DistanceField): boolean {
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
  const distance = low + (high - low) * fz;
  if (distance >= CLEARANCE) return false;
  const gx = ((b - a) * (1 - fy) + (d - c) * fy) * (1 - fz) + ((f - e) * (1 - fy) + (h - g) * fy) * fz;
  const gy = (cd - ab) * (1 - fz) + (gh - ef) * fz;
  const gz = high - low;
  const length = Math.sqrt(gx * gx + gy * gy + gz * gz);
  if (length < 1e-9) return false;
  const push = (CLEARANCE - distance) / length;
  points[i] += gx * push;
  points[i + 1] += gy * push;
  points[i + 2] += gz * push;
  return true;
}
