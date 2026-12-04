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
    const normal = part.geometry.getAttribute("normal") as BufferAttribute;
    // Which face of the piece is its outside: the one its normals mostly turn away from its own centre (a sleeve wraps
    // its tube, a body panel its arc around the torso).
    const centre = part.geometry.boundingSphere?.center;
    let facing = 0;
    for (let v = 0; v < normal.count; v++) {
      facing += normal.getX(v) * (attribute.getX(v) - (centre?.x ?? 0)) + normal.getY(v) * (attribute.getY(v) - (centre?.y ?? 0))
        + normal.getZ(v) * (attribute.getZ(v) - (centre?.z ?? 0));
    }
    const side = facing < 0 ? -1 : 1;
    for (const { line, corners, weights } of stitches[k]) {
      line.forEach((point, i) => {
        let nx = 0, ny = 0, nz = 0;
        point.set(0, 0, 0);
        for (let c = 0; c < 3; c++) {
          const corner = corners[i * 3 + c], weight = weights[i * 3 + c];
          point.x += attribute.getX(corner) * weight; point.y += attribute.getY(corner) * weight; point.z += attribute.getZ(corner) * weight;
          nx += normal.getX(corner) * weight; ny += normal.getY(corner) * weight; nz += normal.getZ(corner) * weight;
        }
        // Lift along the cloth's own normal on the outside face: a fixed radial lift sank the thread into the cloth
        // wherever a fold or the bowed hem faced sideways.
        const length = Math.hypot(nx, ny, nz) || 1;
        const lift = (THREAD_LIFT * side) / length;
        point.x += nx * lift; point.y += ny * lift; point.z += nz * lift;
      });
    }
  });
}
