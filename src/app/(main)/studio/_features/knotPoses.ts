import { type BufferGeometry, Matrix4, Vector3 } from "three";
import type { KnotVertices } from "./knotVertices";

/** A knot as the cloth holds it now: the knot's place and its loop's frame (x along the loop, y across it, z out of the cloth). */
export type KnotPose = { knot: Matrix4; loop: Matrix4; isLong: boolean };

/**
 * Each knot on the cloth as it is now (draped, or the live cloth's latest frame): lifted `liftM` off it along the vertex normal
 * turned away from `centre` (the garment's middle, so it is the outside), the knot `knotLiftM` further out, its loop laid from it
 * towards the vertex its loop ends at, flat on the cloth.
 */
export function knotPoses(geometry: BufferGeometry, knots: KnotVertices[], centre: Vector3, liftM: number, knotLiftM: number): KnotPose[] {
  const position = geometry.getAttribute("position"), normal = geometry.getAttribute("normal");
  if (!position || !normal) return [];
  const at = (k: number) => new Vector3(position.getX(k), position.getY(k), position.getZ(k));
  return knots.map(({ at: index, loopTo, isLong }) => {
    const base = at(index), out = new Vector3(normal.getX(index), normal.getY(index), normal.getZ(index));
    if (out.lengthSq() < 1e-12) out.copy(base).sub(centre);
    out.normalize();
    if (out.dot(base.clone().sub(centre)) < 0) out.negate();
    const start = base.clone().addScaledVector(out, liftM), along = at(loopTo).addScaledVector(out, liftM).sub(start);
    along.addScaledVector(out, -along.dot(out));
    if (along.lengthSq() < 1e-10) along.set(1, 0, 0).addScaledVector(out, -out.x);
    along.normalize();
    const across = new Vector3().crossVectors(out, along).normalize(), flatOut = new Vector3().crossVectors(along, across);
    const loop = new Matrix4().makeBasis(along, across, flatOut).setPosition(start);
    const knot = new Matrix4().makeBasis(along, across, flatOut).setPosition(base.clone().addScaledVector(out, liftM + knotLiftM));
    return { knot, loop, isLong };
  });
}
