import type { BufferGeometry, Face, Vector3 } from "three";
import { Vector3 as Point } from "three";

/** Of the three corners of the face that was hit, the one nearest the spot hit (its index in the geometry's points). */
export function nearestCorner(geometry: BufferGeometry, { a, b, c }: Face, spot: Vector3): number {
  const position = geometry.getAttribute("position"), corner = new Point();
  return [a, b, c].reduce((best, v) => (corner.fromBufferAttribute(position, v).distanceToSquared(spot) < new Point().fromBufferAttribute(position, best).distanceToSquared(spot) ? v : best));
}
