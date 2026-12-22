import type { BufferGeometry } from "three";

/**
 * A piece's free edges (sewn to nothing: hem, opening, sleeve ends, a collar's top) as segments in its texture layout, the flat
 * cut shape in m: [u0, v0, u1, v1] each. Read from the lip `clothGeometry` builds along them (`userData.copies`: a, b, a, b per edge).
 */
export function freeEdgeSegments(geometry: BufferGeometry): number[][] {
  const uv = geometry.getAttribute("uv"), copies = (geometry.userData as { copies?: Uint32Array }).copies;
  if (!uv || !copies) return [];
  const segments: number[][] = [];
  for (let e = 0; e + 3 < copies.length; e += 4) {
    const [a, b] = [copies[e], copies[e + 1]];
    segments.push([uv.getX(a), uv.getY(a), uv.getX(b), uv.getY(b)]);
  }
  return segments;
}
