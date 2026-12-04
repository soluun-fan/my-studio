import type { BufferAttribute } from "three";
import type { MeshedPanel, StitchBinding } from "@/types/drape";
import type { GarmentPart } from "@/types/garment3d";
import { foldShade } from "./foldShade";

/** Threads float this far (m) off the cloth so they never sink into it. */
const THREAD_LIFT = 0.0007;

/** Copies the cloth particles into each piece's render mesh, shades its folds, and moves its threads with it. */
export function updateDrapeParts(positions: Float64Array, parts: GarmentPart[], panels: MeshedPanel[], stitches: StitchBinding[][]) {
  parts.forEach((part, k) => {
    const attribute = part.geometry.getAttribute("position") as BufferAttribute;
    panels[k].particleOf.forEach((particle, local) => {
      attribute.setXYZ(local, positions[particle * 3], positions[particle * 3 + 1], positions[particle * 3 + 2]);
    });
    attribute.needsUpdate = true;
    part.geometry.computeVertexNormals();
    foldShade(part.geometry);
    part.geometry.computeBoundingSphere();
    for (const { line, particles, weights } of stitches[k]) {
      line.forEach((point, i) => {
        point.set(0, 0, 0);
        for (let c = 0; c < 3; c++) {
          const id = particles[i * 3 + c] * 3;
          point.x += positions[id] * weights[i * 3 + c];
          point.y += positions[id + 1] * weights[i * 3 + c];
          point.z += positions[id + 2] * weights[i * 3 + c];
        }
        const radial = Math.hypot(point.x, point.z) || 1;
        point.x += (point.x / radial) * THREAD_LIFT;
        point.z += (point.z / radial) * THREAD_LIFT;
      });
    }
  });
}
