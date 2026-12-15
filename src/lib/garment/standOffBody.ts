import type { DistanceField } from "@/types/mannequin";

/** How much further out (m) drawn cloth lying on the body is shown than it is solved. */
const LIFT = 0.002;
/** Cloth rests this far (m) off the body; from here out to `LOOSE` the lift fades away, so loose cloth is drawn where it is. */
const RESTS = 0.005;
const LOOSE = 0.012;

/**
 * Moves drawn cloth that lies on the body a little further out, for the eye only. Live cloth is coarse: its flat triangles
 * cut under a rounded peak of the body (a bust point), which the field's 1 cm grid also rounds off by a few millimetres, and
 * the body then shows through as dark dots. The solver keeps the cloth where it was.
 */
export function standOffBody(positions: Float32Array, field: DistanceField): void {
  const { origin, size, cell, values } = field, [nx, ny, nz] = size, layer = nx * ny;
  for (let i = 0; i < positions.length; i += 3) {
    const x = (positions[i] - origin[0]) / cell, y = (positions[i + 1] - origin[1]) / cell, z = (positions[i + 2] - origin[2]) / cell;
    if (!(x >= 0 && y >= 0 && z >= 0 && x < nx - 1 && y < ny - 1 && z < nz - 1)) continue;
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
    const at = ix + nx * (iy + ny * iz);
    const a = values[at], b = values[at + 1], c = values[at + nx], d = values[at + nx + 1];
    const e = values[at + layer], f = values[at + layer + 1], g = values[at + layer + nx], h = values[at + layer + nx + 1];
    const ab = a + (b - a) * fx, cd = c + (d - c) * fx, ef = e + (f - e) * fx, gh = g + (h - g) * fx;
    const low = ab + (cd - ab) * fy, high = ef + (gh - ef) * fy, distance = low + (high - low) * fz;
    if (distance >= LOOSE) continue;
    const gx = ((b - a) * (1 - fy) + (d - c) * fy) * (1 - fz) + ((f - e) * (1 - fy) + (h - g) * fy) * fz;
    const gy = (cd - ab) * (1 - fz) + (gh - ef) * fz, gz = high - low, length = Math.hypot(gx, gy, gz);
    if (length === 0) continue;
    const lift = LIFT * Math.min(1, (LOOSE - distance) / (LOOSE - RESTS)) / length;
    positions[i] += gx * lift; positions[i + 1] += gy * lift; positions[i + 2] += gz * lift;
  }
}
