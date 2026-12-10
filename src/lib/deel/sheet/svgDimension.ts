import type { Point } from "@/types/pattern";
import { xmlEscape } from "./xmlEscape";

const TICK = 4;

/**
 * A measurement line with end ticks and its label ("Centre A–B 123.0 cm") written along it, in sheet mm.
 * `shift` moves the whole line sideways (along its normal) off the edge it measures.
 */
export function svgDimension(from: Point, to: Point, label: string, shift: number): string {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const dir = { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
  const normal = { x: -dir.y, y: dir.x };
  const a = { x: from.x + normal.x * shift, y: from.y + normal.y * shift };
  const b = { x: to.x + normal.x * shift, y: to.y + normal.y * shift };
  const tick = (p: Point) =>
    `<line x1="${(p.x - normal.x * TICK).toFixed(1)}" y1="${(p.y - normal.y * TICK).toFixed(1)}" x2="${(p.x + normal.x * TICK).toFixed(1)}" y2="${(p.y + normal.y * TICK).toFixed(1)}"/>`;
  const middle = { x: (a.x + b.x) / 2 - normal.x * 2.5, y: (a.y + b.y) / 2 - normal.y * 2.5 };
  const angle = (Math.atan2(dir.y, dir.x) * 180) / Math.PI;
  const upright = angle > 90 || angle < -90 ? angle + 180 : angle;

  return [
    `<g stroke="#57534e" stroke-width="0.3" fill="none">`,
    `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}"/>`,
    tick(a),
    tick(b),
    `</g>`,
    `<text x="${middle.x.toFixed(1)}" y="${middle.y.toFixed(1)}" font-size="5" fill="#57534e" text-anchor="middle" transform="rotate(${upright.toFixed(2)} ${middle.x.toFixed(1)} ${middle.y.toFixed(1)})">${xmlEscape(label)}</text>`,
  ].join("");
}
