import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { DeelColours, DeelGarmentPiece } from "@/types/deelPattern";
import type { Dictionary } from "@/types/i18n";
import type { Point } from "@/types/pattern";
import { DEEL_PATTERN_SETTINGS } from "../deelPatternSettings";
import { xmlEscape } from "./xmlEscape";

type LayoutText = Dictionary["deelSheet"]["layout"];
export type DeelPieceLayout = { svg: string; width: number; height: number };

const TITLE_ROOM = 140;
/** Pieces lower than this (mm) carry their label underneath, outside the cloth. */
const SMALL = 260;
const LABEL_ROOM = 130;
const bounds = (points: Point[]) => ({
  minX: Math.min(...points.map((p) => p.x)),
  minY: Math.min(...points.map((p) => p.y)),
  maxX: Math.max(...points.map((p) => p.x)),
  maxY: Math.max(...points.map((p) => p.y)),
});
const path = (points: Point[]) => `M${points.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L")} Z`;
const cm = (mm: number) => (mm / 10).toFixed(1);

/** Widest run of cloth along the level y (its width and middle) (polygon crossings), so a label sits on the cloth. */
function runAt(points: Point[], y: number): { width: number; centre: number } {
  const xs = points
    .map((p, i) => [p, points[(i + 1) % points.length]] as const)
    .filter(([a, b]) => (a.y - y) * (b.y - y) < 0)
    .map(([a, b]) => a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y))
    .sort((a, b) => a - b);
  let best = { width: -1, centre: (Math.min(...points.map((p) => p.x)) + Math.max(...points.map((p) => p.x))) / 2 };
  for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > best.width) best = { width: xs[i + 1] - xs[i], centre: (xs[i] + xs[i + 1]) / 2 };
  return best;
}

/** Light text on dark cloth, dark text on light cloth. */
function inkOn(hex: string): string {
  const value = Number.parseInt(hex.slice(1), 16);
  const light = 0.299 * ((value >> 16) & 255) + 0.587 * ((value >> 8) & 255) + 0.114 * (value & 255);
  return light > 150 ? "#1c1917" : "#ffffff";
}

function pieceSvg(piece: DeelGarmentPiece, colours: DeelColours, text: LayoutText): string {
  const fill = piece.contrast && colours.accent ? colours.accent : colours.main;
  const net = bounds(piece.net);
  const cut = bounds(piece.cut);
  const small = cut.maxY - cut.minY < SMALL;
  const ink = small ? "#1c1917" : inkOn(fill);
  const labelY = small ? cut.maxY + 50 : net.minY + (net.maxY - net.minY) * 0.42;
  const run = runAt(piece.net, labelY);
  const labelX = small ? (net.minX + net.maxX) / 2 : run.centre;
  const nameSize = small ? 30 : Math.max(18, Math.min(46, (run.width * 0.9) / (text.names[piece.id].length * 0.62)));
  const lineInk = inkOn(fill);
  const fabric = piece.contrast ? text.contrast : text.main;
  const count = fillTemplate(text.count, { n: piece.count, fabric });
  const infoSize = small ? nameSize * 0.62 : Math.min(nameSize * 0.62, (run.width * 0.9) / (count.length * 0.55));
  const lines = [
    `<text x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" font-size="${nameSize.toFixed(1)}" font-weight="700" fill="${ink}" text-anchor="middle">${xmlEscape(text.names[piece.id])}</text>`,
    `<text x="${labelX.toFixed(1)}" y="${(labelY + nameSize * 1.1).toFixed(1)}" font-size="${infoSize.toFixed(1)}" fill="${ink}" text-anchor="middle">${xmlEscape(count)}</text>`,
    `<text x="${labelX.toFixed(1)}" y="${(labelY + nameSize * 1.1 + infoSize * 1.3).toFixed(1)}" font-size="${infoSize.toFixed(1)}" fill="${ink}" text-anchor="middle">${xmlEscape(fillTemplate(text.size, { w: cm(cut.maxX - cut.minX), h: cm(cut.maxY - cut.minY) }))}</text>`,
  ];
  const folds = piece.folds.map(([a, b]) => `<path d="M${a.x} ${a.y} L${b.x} ${b.y}" stroke="${lineInk}" stroke-width="2" stroke-dasharray="20 6 4 6"/>`);
  // A notch: a short nick from the cutting line in towards the sewing line, where the mark is.
  const notches = (piece.notches ?? []).map((mark) => {
    const onEdges = piece.cut.map((a, i) => {
      const b = piece.cut[(i + 1) % piece.cut.length];
      const span = (b.x - a.x) ** 2 + (b.y - a.y) ** 2 || 1;
      const t = Math.max(0, Math.min(1, ((mark.x - a.x) * (b.x - a.x) + (mark.y - a.y) * (b.y - a.y)) / span));
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    });
    const edge = onEdges.reduce((best, p) => (Math.hypot(p.x - mark.x, p.y - mark.y) < Math.hypot(best.x - mark.x, best.y - mark.y) ? p : best));
    const reach = Math.hypot(edge.x - mark.x, edge.y - mark.y) > 1 ? edge : { x: mark.x, y: mark.y + 8 };
    return `<path d="M${mark.x.toFixed(1)} ${mark.y.toFixed(1)} L${reach.x.toFixed(1)} ${reach.y.toFixed(1)}" stroke="#1c1917" stroke-width="3"/>`;
  });
  return [
    `<path d="${path(piece.cut)}" fill="${fill}" stroke="#1c1917" stroke-width="2.5"/>`,
    `<path d="${path(piece.net)}" fill="none" stroke="${lineInk}" stroke-opacity="0.75" stroke-width="1.6" stroke-dasharray="10 7"/>`,
    ...folds,
    ...notches,
    ...lines,
  ].join("");
}

/**
 * All the deel's pieces laid out on one true-size sheet (SVG, 1 unit = 1 mm) in the photo's fabric colours: the back and
 * the outer front on the first row, the inner front, collar and cuffs on the second. Pure: shown, downloaded and printed.
 */
export function deelPieceLayout(pieces: DeelGarmentPiece[], colours: DeelColours, text: LayoutText): DeelPieceLayout {
  const gap = DEEL_PATTERN_SETTINGS.layoutGap;
  const margin = DEEL_PATTERN_SETTINGS.sheetMargin;
  const rows = [pieces.filter((piece) => piece.id === "back" || piece.id === "outerFront"), pieces.filter((piece) => piece.id !== "back" && piece.id !== "outerFront")];

  const placed: string[] = [];
  let y = margin + TITLE_ROOM;
  let width = 0;
  for (const row of rows) {
    let x = margin;
    let rowHeight = 0;
    for (const piece of row) {
      const box = bounds(piece.cut);
      placed.push(`<g transform="translate(${(x - box.minX).toFixed(1)} ${(y - box.minY).toFixed(1)})">${pieceSvg(piece, colours, text)}</g>`);
      // A small piece carries its name underneath, which can be wider than the piece (30 mm letters).
      const labelWidth = box.maxY - box.minY < SMALL ? text.names[piece.id].length * 30 * 0.62 : 0;
      x += Math.max(box.maxX - box.minX, labelWidth) + gap;
      rowHeight = Math.max(rowHeight, box.maxY - box.minY + (box.maxY - box.minY < SMALL ? LABEL_ROOM : 0));
    }
    width = Math.max(width, x - gap + margin);
    y += rowHeight + gap;
  }
  width = Math.ceil(width);
  const height = Math.ceil(y - gap + margin);

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}mm" height="${height}mm" viewBox="0 0 ${width} ${height}" font-family="Inter, Arial, sans-serif">`,
    `<rect width="${width}" height="${height}" fill="#fbf8f2"/>`,
    `<text x="${margin}" y="${margin + 60}" font-size="64" font-weight="700" fill="#1c1917">${xmlEscape(text.title)}</text>`,
    `<text x="${margin}" y="${margin + 112}" font-size="32" fill="#57534e">${xmlEscape(text.note)}</text>`,
    ...placed,
    `</svg>`,
  ].join("");
  return { svg, width, height };
}
