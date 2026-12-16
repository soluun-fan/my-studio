import type { SolidPiece } from "@/types/solid";

/** A held point (no mass to move) weighs this much in the shape's centre, so a pinned corner keeps the piece where it is. */
const HELD_MASS = 1e6;

/**
 * A piece made solid (plan D2) with the shape its `particles` have in `positions` now: each point's place from the centre of
 * mass, which `solveSolids` turns and moves as one body. A point that appears twice (a welded seam point) counts once.
 */
export function solidPieceOf(particleList: ArrayLike<number>, positions: Float64Array, inverseMass: Float64Array): SolidPiece {
  const particles = Uint32Array.from(new Set(Array.from(particleList)));
  const count = particles.length;
  const mass = Float64Array.from(particles, (v) => (inverseMass[v] > 0 ? 1 / inverseMass[v] : HELD_MASS));
  const total = mass.reduce((sum, m) => sum + m, 0) || 1;
  const centre = [0, 0, 0];
  particles.forEach((v, k) => { for (let a = 0; a < 3; a++) centre[a] += (mass[k] * positions[v * 3 + a]) / total; });
  const rest = new Float64Array(count * 3);
  particles.forEach((v, k) => { for (let a = 0; a < 3; a++) rest[k * 3 + a] = positions[v * 3 + a] - centre[a]; });
  return { particles, rest, mass, rotation: Float64Array.of(0, 0, 0, 1) };
}
