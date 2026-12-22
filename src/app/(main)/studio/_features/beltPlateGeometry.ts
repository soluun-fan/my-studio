import { type BufferGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** A plate's radius against the belt's width, and its most (m): a side plate, and the larger buckle plate at the centre front. */
const SIDE = { share: 0.4, most: 0.024 }, CENTRE = { share: 0.55, most: 0.036 };
/** The plate's thickness (m), the beads round its ring and the petals of the knot in its middle. */
const THICK = 0.0022, BEADS = 12, PETALS = 4;

/**
 * One silver plate of a Mongolian belt (мөнгөн бүс, D-87; local m: x round the belt, y up, z out of it), drawn only: a disc with a
 * raised rim, a ring of beads, four petals round a domed boss as the хээ engraved in it; the centre plate is larger, with a
 * second ring. Radius from the belt's `width`, kept to a silver plate's size on a broad sash.
 */
export function beltPlateGeometry(width: number, isCentre: boolean): BufferGeometry {
  const size = isCentre ? CENTRE : SIDE, r = Math.min(size.share * width, size.most), z = THICK / 2 + 0.003;
  const parts: BufferGeometry[] = [
    new CylinderGeometry(r, r, THICK, 32).rotateX(Math.PI / 2).translate(0, 0, z),
    new TorusGeometry(r * 0.96, r * 0.07, 6, 40).translate(0, 0, z + THICK / 2),
    new SphereGeometry(r * 0.26, 16, 10).scale(1, 1, 0.55).translate(0, 0, z + THICK / 2),
  ];
  for (let k = 0; k < BEADS; k++) {
    const at = (k / BEADS) * 2 * Math.PI;
    parts.push(new SphereGeometry(r * 0.07, 8, 6).translate(Math.cos(at) * r * 0.74, Math.sin(at) * r * 0.74, z + THICK / 2));
  }
  for (let k = 0; k < PETALS; k++) {
    const at = (k / PETALS) * 2 * Math.PI + Math.PI / 4;
    parts.push(new SphereGeometry(r * 0.2, 12, 8).scale(1, 0.45, 0.35).rotateZ(at).translate(Math.cos(at) * r * 0.42, Math.sin(at) * r * 0.42, z + THICK / 2));
  }
  if (isCentre) parts.push(new TorusGeometry(r * 0.56, r * 0.04, 6, 32).translate(0, 0, z + THICK / 2));
  return mergeGeometries(parts.map((part) => part.toNonIndexed()));
}
