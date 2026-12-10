import type { BufferGeometry } from "three";

/** A value (x, y, z) for every point of a `clothGeometry`, from one for every point of the piece: the points of its lip take after those they copy. */
export function spreadToLip(geometry: BufferGeometry, values: ArrayLike<number>, into?: Float32Array): Float32Array {
  const { count, copies } = geometry.userData as { count: number; copies: Uint32Array };
  const all = into ?? new Float32Array((count + copies.length) * 3);
  for (let i = 0; i < count * 3; i++) all[i] = values[i];
  for (let k = 0; k < copies.length; k++) for (let axis = 0; axis < 3; axis++) all[(count + k) * 3 + axis] = values[copies[k] * 3 + axis];
  return all;
}
