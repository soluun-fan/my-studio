import { BufferGeometry, Float32BufferAttribute } from "three";
import type { Vector3 } from "three";
import type { MeshedPanel } from "@/types/drape";

/**
 * Render mesh of one meshed piece: `position` follows the cloth particles (sewn), morph target 0 holds the piece laid
 * flat (`flat`, one per point) for the exploded view, and `uv` is the pattern position in metres (true-scale weave).
 */
export function panelGeometry(panel: MeshedPanel, particles: Float64Array, flat: Vector3[], uvs: [number, number][]): BufferGeometry {
  const positions = new Float32Array(panel.points.length * 3);
  panel.particleOf.forEach((particle, local) => {
    positions[local * 3] = particles[particle * 3];
    positions[local * 3 + 1] = particles[particle * 3 + 1];
    positions[local * 3 + 2] = particles[particle * 3 + 2];
  });
  const flatGeometry = new BufferGeometry();
  flatGeometry.setAttribute("position", new Float32BufferAttribute(flat.flatMap((point) => point.toArray()), 3));
  flatGeometry.setIndex(Array.from(panel.triangles));
  flatGeometry.computeVertexNormals();

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs.flat(), 2));
  // Fold shading (white = unshaded) until the drape writes it.
  geometry.setAttribute("color", new Float32BufferAttribute(new Float32Array(positions.length).fill(1), 3));
  geometry.setIndex(Array.from(panel.triangles));
  geometry.computeVertexNormals();
  geometry.morphAttributes.position = [flatGeometry.getAttribute("position")];
  geometry.morphAttributes.normal = [flatGeometry.getAttribute("normal")];
  geometry.computeBoundingSphere();
  flatGeometry.dispose();
  return geometry;
}
