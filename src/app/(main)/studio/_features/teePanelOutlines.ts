import { resamplePolyline } from "@/lib/drape/resamplePolyline";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { PanelOutline, SeamLink } from "@/types/drape";
import type { Point } from "@/types/pattern";

type LoopPart = { name?: string; points: Point[]; reverse?: boolean };

/** Closed outline from edges joined end to end (each listed in its seam direction, `reverse` to walk it backwards). */
function loop(key: string, parts: LoopPart[]): PanelOutline {
  const boundary: Point[] = [];
  const edges: Record<string, number[]> = {};
  parts.forEach((part, p) => {
    const points = part.reverse ? part.points.slice().reverse() : part.points;
    const indices = points.map((point, k) => {
      if (k === 0 && boundary.length) return boundary.length - 1;
      if (p === parts.length - 1 && k === points.length - 1) return 0;
      boundary.push(point);
      return boundary.length - 1;
    });
    if (part.name) edges[part.name] = part.reverse ? indices.reverse() : indices;
  });
  return { key, boundary, edges };
}

/**
 * Outlines of every tee piece, sampled about `spacing` metres apart, with seams sampled identically on both sides
 * (the longer side sets the count, so eased edges gather evenly between notches). `curves` come from `teeEdgeCurves` (cm); the
 * neckband is `bandLength` × `bandWidth` metres and its long edge is sewn round the neckline from centre back.
 */
export function teePanelOutlines(curves: Record<string, Point[]>, bandLength: number, bandWidth: number, spacing: number) {
  const count = (...names: string[]) => Math.max(1, Math.ceil(Math.max(...names.map((n) => polylineLength(curves[n]))) / 100 / spacing));
  const sampled = (name: string, segments: number) => resamplePolyline(curves[name], segments).map((p) => ({ x: p.x / 100, y: p.y / 100 }));
  const pairs: [string, string][] = [];
  for (const side of [1, -1]) {
    pairs.push([`front.shoulder${side}`, `back.shoulder${side}`], [`front.side${side}`, `back.side${side}`]);
    for (const part of ["Top", "Low"]) {
      pairs.push([`front.armhole${part}${side}`, `sleeve.capFront${part}`], [`back.armhole${part}${side}`, `sleeve.capBack${part}`]);
    }
  }
  const shared: Record<string, number> = {};
  for (const [a, b] of pairs) shared[a] = shared[b] = Math.max(shared[a] ?? 0, count(a, b));
  shared["sleeve.underFront"] = shared["sleeve.underBack"] = count("sleeve.underFront", "sleeve.underBack");
  const edge = (name: string, reverse = false): LoopPart => ({ name, points: sampled(name, shared[name] ?? count(name)), reverse });

  const panels: PanelOutline[] = (["front", "back"] as const).map((id) => loop(id, [
    edge(`${id}.neck1`), edge(`${id}.shoulder1`), edge(`${id}.armholeTop1`), edge(`${id}.armholeLow1`), edge(`${id}.side1`),
    edge(`${id}.hem`), edge(`${id}.side-1`, true), edge(`${id}.armholeLow-1`, true), edge(`${id}.armholeTop-1`, true),
    edge(`${id}.shoulder-1`, true), edge(`${id}.neck-1`, true),
  ]));
  for (const side of [1, -1]) {
    panels.push(loop(`sleeve-${side}`, [
      edge("sleeve.capBackLow", true), edge("sleeve.capBackTop", true), edge("sleeve.capFrontTop"), edge("sleeve.capFrontLow"),
      edge("sleeve.underFront"), edge("sleeve.hem"), edge("sleeve.underBack", true),
    ]));
  }

  // Neckband: its long edge runs round the neckline from centre back via the left side (+x), shorter than the neckline.
  const neck = ["back.neck1", "front.neck1", "front.neck-1", "back.neck-1"];
  const lengths = neck.map((name) => polylineLength(curves[name]));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  let along = 0;
  const bandParts: LoopPart[] = neck.map((name, k) => {
    const from = (along / total) * bandLength;
    along += lengths[k];
    const to = (along / total) * bandLength;
    // Front neck halves and the right back half run centre → neck point, against the band's direction: walk them back.
    const isAgainst = k % 2 === 1;
    const ends = isAgainst ? [{ x: to, y: 0 }, { x: from, y: 0 }] : [{ x: from, y: 0 }, { x: to, y: 0 }];
    return { name: `band.${k}`, points: resamplePolyline(ends, count(name)), reverse: isAgainst };
  });
  const across = Math.max(1, Math.round(bandWidth / spacing));
  const end = (x: number) => resamplePolyline([{ x, y: 0 }, { x, y: bandWidth }], across);
  const top = resamplePolyline([{ x: bandLength, y: bandWidth }, { x: 0, y: bandWidth }], Math.ceil(bandLength / spacing));
  panels.push(loop("neckband", [...bandParts, { name: "band.endB", points: end(bandLength) }, { points: top }, { name: "band.endA", points: end(0), reverse: true }]));

  const panelOf = (name: string) => (name.startsWith("sleeve") ? null : name.split(".")[0]);
  const seams: SeamLink[] = [];
  for (const side of [1, -1]) {
    const sleeve = `sleeve-${side}`;
    seams.push({ a: ["front", `front.shoulder${side}`], b: ["back", `back.shoulder${side}`] });
    seams.push({ a: ["front", `front.side${side}`], b: ["back", `back.side${side}`] });
    for (const part of ["Top", "Low"]) {
      seams.push({ a: ["front", `front.armhole${part}${side}`], b: [sleeve, `sleeve.capFront${part}`] });
      seams.push({ a: ["back", `back.armhole${part}${side}`], b: [sleeve, `sleeve.capBack${part}`] });
    }
    seams.push({ a: [sleeve, "sleeve.underFront"], b: [sleeve, "sleeve.underBack"] });
  }
  neck.forEach((name, k) => seams.push({ a: ["neckband", `band.${k}`], b: [panelOf(name) ?? "", name] }));
  seams.push({ a: ["neckband", "band.endA"], b: ["neckband", "band.endB"] });
  return { panels, seams };
}
