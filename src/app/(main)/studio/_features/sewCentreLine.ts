import type { DrapedPart } from "@/types/drape";

/** Height bands (m) the centre line is sampled in. */
const BAND = 0.02;

/**
 * The outer front's centre line, where its энгэр is joined (x = 0), from the neck down to the hem: in each height band, the
 * point of the part nearest the centre. Vertex ids of `part`.
 */
export function sewCentreLine(part: DrapedPart): number[] {
  const best = new Map<number, number>();
  for (let v = 0; v < part.position.length / 3; v++) {
    const band = Math.round(part.position[v * 3 + 1] / BAND);
    const held = best.get(band);
    if (held === undefined || Math.abs(part.position[v * 3]) < Math.abs(part.position[held * 3])) best.set(band, v);
  }
  return [...best].sort(([a], [b]) => b - a).map(([, v]) => v).filter((v) => Math.abs(part.position[v * 3]) < 0.02);
}
