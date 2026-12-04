import type { ClothBinding, ClothState, ClothSurface } from "@/types/cloth";
import type { TorsoProfile } from "@/types/garment3d";
import { projectBodyCollision } from "./projectBodyCollision";
import { smoothClothNormals } from "./smoothClothNormals";
import { createClothCollider } from "./createClothCollider";
import { projectLimbCollision } from "./projectLimbCollision";

/** Update sewn geometry and thread positions only; morph targets remain the true-scale flat patterns. */
export function updateClothSurfaces(state: ClothState, surfaces: ClothSurface[], body: TorsoProfile) {
  const collideCloth = createClothCollider(state);
  const displacement = (binding: ClothBinding, axis: number) => {
    let delta = 0;
    for (let k = 0; k < binding.ids.length; k++) {
      const i = binding.ids[k] * 3 + axis;
      delta += (state.positions[i] - state.rest[i]) * binding.weights[k];
    }
    return delta;
  };
  for (const surface of surfaces) {
    const position = surface.geometry.getAttribute("position");
    for (let vertex = 0; vertex < position.count; vertex++) {
      const i = vertex * 3;
      const binding = surface.bindings[vertex];
      position.setXYZ(vertex,
        surface.rest[i] + displacement(binding, 0),
        surface.rest[i + 1] + displacement(binding, 1),
        surface.rest[i + 2] + displacement(binding, 2));
      // The detailed mesh can cross a convex body between cage particles; resolve that final gap too.
      const array = position.array as Float32Array;
      const limbs = state.limbs ?? [];
      if (!surface.isSleeve && limbs.length) projectLimbCollision(array, i, limbs, true);
      projectBodyCollision(array, i, body);
      if (surface.isSleeve && vertex >= surface.supportVertexCount && !limbs.length) collideCloth(array, i);
      if (surface.isSleeve && limbs.length) projectLimbCollision(array, i, limbs, false);
    }
    position.needsUpdate = true;
    surface.geometry.computeVertexNormals();
    smoothClothNormals(surface.geometry);
    surface.geometry.computeBoundingSphere();
    surface.stitches.forEach((line, l) => line.forEach((point, p) => {
      const rest = surface.stitchRest[l][p];
      const binding = surface.stitchBindings[l][p];
      point.set(rest.x + displacement(binding, 0), rest.y + displacement(binding, 1), rest.z + displacement(binding, 2));
    }));
  }
}
