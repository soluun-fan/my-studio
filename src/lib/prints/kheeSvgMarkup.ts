import type { KheeDrawing, KheeStroke } from "@/types/prints";

const pathOf = ({ points, isClosed }: KheeStroke, dx: number, dy: number) =>
  `M${points.map(({ x, y }) => `${(x + dx).toFixed(3)} ${(y + dy).toFixed(3)}`).join("L")}${isClosed ? "Z" : ""}`;

/**
 * An ornament's SVG markup in `hex` (mm, its tile repeated to cover `width` × `height` from 0, and one tile round it so lines
 * running off an edge come back on the other): squares, then its lines, the gaps under the lines on top cut out with a mask so
 * the cloth (or a transparent background) shows through them. `id` keeps two drawings in one document apart.
 */
export function kheeSvgMarkup(drawing: KheeDrawing, hex: string, width: number, height: number, id: string): string {
  const tile = drawing.tileMm, shifts: [number, number][] = [];
  for (let dx = -tile; dx < width + tile; dx += tile) for (let dy = -tile; dy < height + tile; dy += tile) shifts.push([dx, dy]);
  const under = drawing.strokes.filter((stroke) => !stroke.halo), over = drawing.strokes.filter((stroke) => stroke.halo);
  const lines = (strokes: KheeStroke[], cap: string, colour: string, widen = 0) => strokes.map((stroke) =>
    `<path d="${shifts.map(([dx, dy]) => pathOf(stroke, dx, dy)).join("")}" fill="none" stroke="${colour}" stroke-width="${(stroke.width + widen * 2 * (stroke.halo ?? 0)).toFixed(3)}" stroke-linecap="${cap}" stroke-linejoin="round"/>`).join("");
  const rects = (drawing.rects ?? []).flatMap((rect) => shifts.map(([dx, dy]) =>
    `<rect x="${(rect.x + dx).toFixed(3)}" y="${(rect.y + dy).toFixed(3)}" width="${rect.width.toFixed(3)}" height="${rect.height.toFixed(3)}"/>`)).join("");
  const mask = over.length
    ? `<mask id="${id}-gaps" maskUnits="userSpaceOnUse" x="${-tile}" y="${-tile}" width="${width + 2 * tile}" height="${height + 2 * tile}"><rect x="${-tile}" y="${-tile}" width="${width + 2 * tile}" height="${height + 2 * tile}" fill="#fff"/>${lines(over, "butt", "#000", 1)}</mask>`
    : "";
  return `${mask}<g fill="${hex}">${rects}</g><g${over.length ? ` mask="url(#${id}-gaps)"` : ""}>${lines(under, "round", hex)}</g>${lines(over, "butt", hex)}`;
}
