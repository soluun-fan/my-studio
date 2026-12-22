import { BufferAttribute, BufferGeometry } from "three";
import type { GhostSheet, Vec3 } from "@/types/shaping";

/** A preview's mesh, and the line round it: the free edge of a hanging part, all four sides of a patch. */
export function sheetGeometry({ rows, isClosed }: GhostSheet): { geometry: BufferGeometry; outline: Vec3[] } {
  const across = rows[0].length, index: number[] = [];
  for (let row = 0; row + 1 < rows.length; row++) {
    for (let k = 0; k < (isClosed ? across : across - 1); k++) {
      const a = row * across + k, b = row * across + ((k + 1) % across);
      index.push(a, a + across, b, b, a + across, b + across);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(rows.flat(2)), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const last = rows[rows.length - 1];
  const outline = isClosed ? [...last, last[0]] : [...rows[0], ...rows.map((row) => row[across - 1]), ...last.toReversed(), ...rows.map((row) => row[0]).toReversed()];
  return { geometry, outline };
}
