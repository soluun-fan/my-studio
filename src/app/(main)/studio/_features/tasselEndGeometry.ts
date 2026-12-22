import { type BufferGeometry, CylinderGeometry, SphereGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { plainClothAttributes } from "./plainClothAttributes";

/** The cord's radius, the tassel's head and its fringe (m): a bound knob, then threads spreading to their cut ends. */
const CORD_R = 0.0035, HEAD_R = 0.008, FRINGE = { length: 0.06, top: 0.006, foot: 0.016, threads: 28 };

/**
 * A cord belt's end hanging from its knot, `length` long to its tassel, to its `side` (-1 or 1) (local m: x round the belt, y up, z
 * out): the cord, the tassel's bound head and its fringe, the threads drawn as many narrow faces. Not simulated: drawn only.
 */
export function tasselEndGeometry(length: number, side: number): BufferGeometry {
  const sway = side * 0.012, standOut = 0.02;
  const cord = new CylinderGeometry(CORD_R, CORD_R, length, 8, 1).translate(0, -length / 2, 0);
  const head = new SphereGeometry(HEAD_R, 12, 8).scale(1, 1.3, 1).translate(0, -length, 0);
  const fringe = new CylinderGeometry(FRINGE.top, FRINGE.foot, FRINGE.length, FRINGE.threads, 3, true).translate(0, -length - HEAD_R - FRINGE.length / 2, 0);
  const tassel = mergeGeometries([cord.toNonIndexed(), head.toNonIndexed(), fringe.toNonIndexed()]);
  // Hung a little to its side and out over the cloth below the waist.
  tassel.rotateZ(-side * 0.08).translate(sway, 0, standOut);
  tassel.computeVertexNormals();
  return plainClothAttributes(tassel);
}
