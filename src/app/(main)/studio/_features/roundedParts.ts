import type { DrapedPart } from "@/types/drape";
import { surfaceNormals } from "./surfaceNormals";

/** How far a new point moves from the straight middle of an edge towards the curve its ends face along (Boubekeur & Alexa 2008, "Phong tessellation"). */
const ROUNDING = 0.75;

/** One piece with every triangle split in four, the new points on the curve of the cloth rather than on its flat facets. */
function rounded(part: DrapedPart, normals: Float32Array): DrapedPart {
  const { position, index, trim } = part, count = position.length / 3;
  const middles = new Map<number, number>(), ends: [number, number][] = [];
  const middle = (a: number, b: number) => {
    const key = Math.min(a, b) * count + Math.max(a, b);
    const known = middles.get(key) ?? count + ends.push([a, b]) - 1;
    middles.set(key, known);
    return known;
  };
  const faces: number[] = [];
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t], index[t + 1], index[t + 2]], ab = middle(a, b), bc = middle(b, c), ca = middle(c, a);
    faces.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  }
  const freeEdges: number[] = [];
  for (let e = 0; e < trim.freeEdges.length; e += 2) { const [a, b] = [trim.freeEdges[e], trim.freeEdges[e + 1]]; freeEdges.push(a, middle(a, b), middle(a, b), b); }
  const halfway = (values: number[], size: number) => [...values, ...ends.flatMap(([a, b]) => Array.from({ length: size }, (_, i) => (values[a * size + i] + values[b * size + i]) / 2))];
  const curved = halfway(position, 3);
  ends.forEach(([a, b], k) => {
    // How far the middle lies above the plane the cloth faces along at each end.
    const above = [a, b].map((end) => [0, 1, 2].reduce((sum, axis) => sum + ((position[(a + b - end) * 3 + axis] - position[end * 3 + axis]) / 2) * normals[end * 3 + axis], 0));
    for (let axis = 0; axis < 3; axis++) curved[(count + k) * 3 + axis] -= (ROUNDING / 2) * (above[0] * normals[a * 3 + axis] + above[1] * normals[b * 3 + axis]);
  });
  return { ...part, position: curved, index: faces, flat: halfway(part.flat, 3), uv: halfway(part.uv, 2), tightness: halfway(part.tightness, 1), trim: { lines: halfway(trim.lines, 4), freeEdges } };
}

/** The garment's pieces with the facets of the simulated mesh rounded off. The simulated points stay where they are and seams stay closed. */
export function roundedParts(parts: DrapedPart[]): DrapedPart[] {
  const normals = surfaceNormals(parts);
  return parts.map((part, k) => rounded(part, normals[k]));
}
