import type { SolidPiece } from "@/types/solid";
import { turnOfMatrix } from "./turnOfMatrix";

/** Scratch for the turn: the covariance of where the points are against where they rest. */
const covariance = new Float64Array(9);

/**
 * Solidified pieces (plan D2, CLO's Solidify) back to their own shape, each as one body (shape matching, Müller et al. 2005):
 * the best turn and move of the resting shape onto where the points are, and every point set on it. Done once a substep before
 * the body pushes the cloth out, so a solid piece still falls, is carried by its seams and lies on the body, but never bends
 * or stretches. A held point (no mass to move) stays where it is and holds the shape by its weight in the centre.
 */
export function solveSolids(p: Float64Array, w: Float64Array, solids: SolidPiece[]): void {
  for (const { particles, rest, mass, rotation } of solids) {
    let total = 0;
    const centre = [0, 0, 0];
    particles.forEach((v, k) => { total += mass[k]; for (let a = 0; a < 3; a++) centre[a] += mass[k] * p[v * 3 + a]; });
    for (let a = 0; a < 3; a++) centre[a] /= total;
    covariance.fill(0);
    particles.forEach((v, k) => {
      for (let c = 0; c < 3; c++) {
        const restAlong = mass[k] * rest[k * 3 + c];
        for (let r = 0; r < 3; r++) covariance[c * 3 + r] += (p[v * 3 + r] - centre[r]) * restAlong;
      }
    });
    turnOfMatrix(covariance, rotation);
    const [x, y, z, s] = rotation;
    particles.forEach((v, k) => {
      if (w[v] === 0) return;
      const [rx, ry, rz] = [rest[k * 3], rest[k * 3 + 1], rest[k * 3 + 2]];
      // The rest place turned by the quaternion: r + 2s(u×r) + 2u×(u×r), u = (x, y, z).
      const cx = y * rz - z * ry, cy = z * rx - x * rz, cz = x * ry - y * rx;
      p[v * 3] = centre[0] + rx + 2 * (s * cx + y * cz - z * cy);
      p[v * 3 + 1] = centre[1] + ry + 2 * (s * cy + z * cx - x * cz);
      p[v * 3 + 2] = centre[2] + rz + 2 * (s * cz + x * cy - y * cx);
    });
  }
}
