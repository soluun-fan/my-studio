import type { ClothState } from "@/types/cloth";
import type { TorsoProfile } from "@/types/garment3d";
import { projectBodyCollision } from "./projectBodyCollision";
import { createClothCollider } from "./createClothCollider";
import { projectLimbCollision } from "./projectLimbCollision";

/** One fixed XPBD substep; callers accumulate elapsed time and never pass a variable timestep. */
export function stepCloth(state: ClothState, body: TorsoProfile, dt = 1 / 120) {
  const { positions: p, previous, inverseMass: mass, constraints } = state;
  const damping = Math.exp(-state.fabric.damping * dt);
  for (let vertex = 0; vertex < mass.length; vertex++) {
    if (mass[vertex] === 0) continue;
    const i = vertex * 3;
    for (let axis = 0; axis < 3; axis++) {
      const value = p[i + axis];
      p[i + axis] += (value - previous[i + axis]) * damping;
      previous[i + axis] = value;
    }
    p[i + 1] -= 9.81 * dt * dt;
  }
  for (const constraint of constraints) constraint.lambda = 0;
  for (let iteration = 0; iteration < 5; iteration++) {
    // Alternate direction to reduce bias from solving down the garment in one direction.
    for (let n = 0; n < constraints.length; n++) {
      const c = constraints[iteration % 2 ? constraints.length - 1 - n : n];
      const a = c.a * 3;
      const b = c.b * 3;
      const dx = p[a] - p[b];
      const dy = p[a + 1] - p[b + 1];
      const dz = p[a + 2] - p[b + 2];
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const weight = mass[c.a] + mass[c.b];
      if (distance < 1e-9 || weight === 0 || (c.unilateral && distance <= c.rest)) continue;
      const alpha = c.compliance / (dt * dt);
      const lambda = (-(distance - c.rest) - alpha * c.lambda) / (weight + alpha);
      c.lambda += lambda;
      const scale = lambda / distance;
      const wa = scale * mass[c.a];
      const wb = scale * mass[c.b];
      p[a] += dx * wa; p[a + 1] += dy * wa; p[a + 2] += dz * wa;
      p[b] -= dx * wb; p[b + 1] -= dy * wb; p[b + 2] -= dz * wb;
    }
    const limbs = state.limbs ?? [];
    const bodyVertices = state.bodyPatch ? state.bodyPatch.start + (state.bodyPatch.rows + 1) * state.bodyPatch.columns : 0;
    for (let vertex = 0; vertex < mass.length; vertex++) {
      if (mass[vertex] === 0) continue;
      const i = vertex * 3;
      // Bodice settles on the body last (it lies between arm and body); sleeves settle on the arm last (they wrap it).
      const isBodice = vertex < bodyVertices;
      let hit = isBodice && limbs.length > 0 && projectLimbCollision(p, i, limbs, true);
      hit = projectBodyCollision(p, i, body) || hit;
      if (!isBodice && limbs.length > 0) hit = projectLimbCollision(p, i, limbs, false) || hit;
      if (hit) {
        // Contact friction dissipates motion instead of allowing the fabric to slide forever.
        previous[i] += (p[i] - previous[i]) * 0.16;
        previous[i + 1] += (p[i + 1] - previous[i + 1]) * 0.16;
        previous[i + 2] += (p[i + 2] - previous[i + 2]) * 0.16;
      }
    }
    // An empty sleeve can fall against the bodice; a posed arm holds its sleeve up, and the only place the two layers
    // touch, the underarm crease, is hidden.
    const collideCloth = limbs.length ? () => {} : createClothCollider(state);
    for (const patch of state.sleevePatches ?? []) {
      for (let vertex = patch.start + patch.columns; vertex < patch.start + (patch.rows + 1) * patch.columns; vertex++) {
        collideCloth(p, vertex * 3);
      }
    }
    // Keep sleeve-root bindings aligned with the torso while the free cloth vertices move.
    for (const { vertex, binding } of state.attachments) {
      for (let axis = 0; axis < 3; axis++) {
        let displacement = 0;
        binding.ids.forEach((id, k) => { displacement += (p[id * 3 + axis] - state.rest[id * 3 + axis]) * binding.weights[k]; });
        p[vertex * 3 + axis] = state.rest[vertex * 3 + axis] + displacement;
      }
    }
  }
}
