import type { DrapedPart } from "@/types/drape";
import { splitRounded } from "./splitRounded";
import { surfaceNormals } from "./surfaceNormals";

/** One piece with every triangle split in four on the curve of the cloth. */
function rounded(part: DrapedPart, normals: Float32Array): DrapedPart {
  const { trim } = part, { position, index, ends, middle } = splitRounded(part, normals);
  const freeEdges: number[] = [];
  for (let e = 0; e < trim.freeEdges.length; e += 2) { const [a, b] = [trim.freeEdges[e], trim.freeEdges[e + 1]]; freeEdges.push(a, middle(a, b), middle(a, b), b); }
  const halfway = (values: number[], size: number) => [...values, ...ends.flatMap(([a, b]) => Array.from({ length: size }, (_, i) => (values[a * size + i] + values[b * size + i]) / 2))];
  return { ...part, position, index, flat: halfway(part.flat, 3), uv: halfway(part.uv, 2), tightness: halfway(part.tightness, 1), fit: part.fit && { stretch: halfway(part.fit.stretch, 1), limit: halfway(part.fit.limit, 1), pressure: halfway(part.fit.pressure, 1), strain: halfway(part.fit.strain, 1), stress: halfway(part.fit.stress, 1) }, trim: { lines: halfway(trim.lines, 4), freeEdges } };
}

/** The garment's pieces with the facets of the simulated mesh rounded off. The simulated points stay where they are and seams stay closed. */
export function roundedParts(parts: DrapedPart[]): DrapedPart[] {
  const normals = surfaceNormals(parts);
  return parts.map((part, k) => rounded(part, normals[k]));
}
