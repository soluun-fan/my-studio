import type { DrawnSurface, Surface } from "@/types/mannequin";

/** How much (m) of the surface round a patch goes with it undrawn. */
const MARGIN = 0.02;
const round = (value: number) => Math.round(value * 1e5) / 1e5;

/** The part of a surface where `above` is positive, to be drawn over the rest of it. */
export function drawnPatch({ positions, triangles }: Surface, above: (point: number) => number): DrawnSurface {
  const renamed = new Map<number, number>(), position: number[] = [], shown: number[] = [], margin: number[] = [];
  for (let t = 0; t < triangles.length; t += 3) {
    const corners = [triangles[t], triangles[t + 1], triangles[t + 2]], least = Math.min(...corners.map(above));
    if (least < -MARGIN) continue;
    for (const v of corners) {
      if (!renamed.has(v)) { renamed.set(v, renamed.size); position.push(round(positions[v * 3]), round(positions[v * 3 + 1]), round(positions[v * 3 + 2])); }
      (least > 0 ? shown : margin).push(renamed.get(v)!);
    }
  }
  return { position, index: [...shown, ...margin], shown: shown.length };
}
