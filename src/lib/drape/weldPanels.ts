import type { MeshedPanel, PanelOutline, SeamLink } from "@/types/drape";
import { meshPolygon } from "./meshPolygon";

/**
 * Meshes every flat piece (each at its own spacing, m) and sews them into one cloth: matching seam points become a single particle, so seams can
 * never pull apart and the cloth bends across them like real sewn fabric.
 */
export function weldPanels(outlines: PanelOutline[], seams: SeamLink[], spacings: number[]): { panels: MeshedPanel[]; particleCount: number } {
  const meshes = outlines.map((outline, k) => meshPolygon(outline.boundary, spacings[k], outline.internal));
  const offsets: number[] = [];
  let total = 0;
  for (const mesh of meshes) { offsets.push(total); total += mesh.points.length; }
  const parent = Int32Array.from({ length: total }, (_, i) => i);
  const root = (i: number): number => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
  const indexOf = new Map(outlines.map((outline, k) => [outline.key, k]));
  const globalEdge = ([key, name]: [string, string]) => {
    const k = indexOf.get(key);
    const edge = k === undefined ? undefined : outlines[k].edges[name];
    if (k === undefined || !edge) throw new Error(`Unknown seam edge ${key}/${name}`);
    return edge.map((local) => offsets[k] + local);
  };
  for (const seam of seams) {
    const a = globalEdge(seam.a), b = globalEdge(seam.b);
    if (a.length !== b.length) throw new Error(`Seam ${seam.a[1]} ↔ ${seam.b[1]} is sampled unevenly`);
    a.forEach((point, i) => { const ra = root(point), rb = root(b[i]); if (ra !== rb) parent[Math.max(ra, rb)] = Math.min(ra, rb); });
  }
  const particle = new Int32Array(total).fill(-1);
  let particleCount = 0;
  for (let i = 0; i < total; i++) { const r = root(i); if (particle[r] < 0) particle[r] = particleCount++; particle[i] = particle[r]; }
  const panels = outlines.map((outline, k) => ({
    key: outline.key,
    points: meshes[k].points,
    triangles: meshes[k].triangles,
    particleOf: Uint32Array.from(meshes[k].points, (_, local) => particle[offsets[k] + local]),
  }));
  return { panels, particleCount };
}
