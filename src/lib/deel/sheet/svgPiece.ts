import type { Dictionary } from "@/types/i18n";
import type { DeelPatternPiece } from "@/types/deelPattern";
import type { Point } from "@/types/pattern";
import { polylinePath } from "../polylinePath";
import { svgTextBlock } from "./svgTextBlock";
import { xmlEscape } from "./xmlEscape";

type LabelBox = { x: number; y: number; width: number; nameSize: number };

const centroid = (points: Point[]) => ({
  x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
  y: points.reduce((sum, p) => sum + p.y, 0) / points.length,
});

/** Text written along a line, `inset` mm towards `inside`, turned to read left-to-right or bottom-to-top. */
const alongLine = (from: Point, to: Point, inside: Point, inset: number, label: string, size: number, colour: string) => {
  const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  let normal = { x: -(to.y - from.y) / length, y: (to.x - from.x) / length };
  if (normal.x * (inside.x - mid.x) + normal.y * (inside.y - mid.y) < 0) normal = { x: -normal.x, y: -normal.y };
  const at = { x: mid.x + normal.x * inset, y: mid.y + normal.y * inset };
  const raw = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
  const angle = raw > 90 || raw <= -90 ? raw + 180 : raw;
  return `<text x="${at.x.toFixed(1)}" y="${at.y.toFixed(1)}" font-size="${size}" fill="${colour}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${angle.toFixed(2)} ${at.x.toFixed(1)} ${at.y.toFixed(1)})">${xmlEscape(label)}</text>`;
};

const arrowHead = (tip: Point, from: Point) => {
  const length = Math.hypot(tip.x - from.x, tip.y - from.y) || 1;
  const dir = { x: (tip.x - from.x) / length, y: (tip.y - from.y) / length };
  const side = { x: -dir.y, y: dir.x };
  const back = { x: tip.x - dir.x * 8, y: tip.y - dir.y * 8 };
  return polylinePath([{ x: back.x + side.x * 3, y: back.y + side.y * 3 }, tip, { x: back.x - side.x * 3, y: back.y - side.y * 3 }]);
};

/** One pattern piece as SVG (piece mm): cutting line, sewing line, folds, grainline, extra neck lines, name and cut count. */
export function svgPiece(piece: DeelPatternPiece, text: Dictionary["deelSheet"], label: LabelBox): string {
  const inside = centroid(piece.net);
  const [grainFrom, grainTo] = piece.grain;
  const folds = piece.folds
    .map(([a, b]) => `<path d="${polylinePath([a, b])}" stroke="#9f1d1d" stroke-width="1.2" stroke-dasharray="10 3 2 3" fill="none"/>${alongLine(a, b, inside, 6, text.fold, 4.5, "#9f1d1d")}`)
    .join("");
  const lines = piece.lines
    .map((line) => {
      const style = line.kind === "cut" ? `stroke="#1c1917" stroke-width="0.45"` : `stroke="#9f1d1d" stroke-width="0.45" stroke-dasharray="1.5 2"`;
      const net = line.net ? `<path d="${polylinePath(line.net)}" stroke="#78716c" stroke-width="0.3" stroke-dasharray="4 2" fill="none"/>` : "";
      const first = line.points[0];
      const last = line.points[line.points.length - 1];
      const colour = line.kind === "cut" ? "#44403c" : "#9f1d1d";
      const tag = line.labelAt
        ? `<text x="${line.labelAt.x.toFixed(1)}" y="${line.labelAt.y.toFixed(1)}" font-size="3.6" fill="${colour}">← ${xmlEscape(text.lines[line.label])}</text>`
        : alongLine(first, last, inside, 5, text.lines[line.label], 3.6, colour);
      return `${net}<path d="${polylinePath(line.points)}" ${style} fill="none"/>${tag}`;
    })
    .join("");
  const name = svgTextBlock(text.pieceNames[piece.id], label.x, label.y, label.width, label.nameSize, 700);
  const count = svgTextBlock(text.cutCounts[piece.id], label.x, label.y + name.height + 2, label.width, Math.max(4, label.nameSize * 0.55));

  return [
    `<path d="${polylinePath(piece.cut, true)}" fill="#fffdf8" stroke="#1c1917" stroke-width="0.7"/>`,
    `<path d="${polylinePath(piece.net, true)}" fill="none" stroke="#78716c" stroke-width="0.35" stroke-dasharray="4 2"/>`,
    folds,
    lines,
    `<g stroke="#1c1917" stroke-width="0.6" fill="none"><path d="${polylinePath([grainFrom, grainTo])}"/><path d="${arrowHead(grainTo, grainFrom)}"/><path d="${arrowHead(grainFrom, grainTo)}"/></g>`,
    alongLine(grainFrom, grainTo, { x: grainFrom.x + 1000, y: grainFrom.y - 1000 }, 5, text.grain, 4, "#1c1917"),
    name.svg,
    count.svg,
  ].join("");
}
