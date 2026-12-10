import type { Dictionary } from "@/types/i18n";
import type { DeelInput } from "@/types/deel";
import type { DeelFit, DeelPattern } from "@/types/deelPattern";
import type { Point } from "@/types/pattern";
import { DEEL_PATTERN_SETTINGS } from "../deelPatternSettings";
import { svgDimension } from "./svgDimension";
import { svgPiece } from "./svgPiece";
import { svgSheetNotes } from "./svgSheetNotes";

type SheetInput = { pattern: DeelPattern; input: DeelInput; fit: DeelFit; text: Dictionary["deelSheet"] };
export type DeelSheet = { svg: string; width: number; height: number };

const NOTES_WIDTH = 380;
const TOP_ROOM = 40;
/** Room left of the centre fold for the length dimension, mm. */
const LEFT_ROOM = 25;

const bounds = (points: Point[]) => ({
  minX: Math.min(...points.map((p) => p.x)),
  minY: Math.min(...points.map((p) => p.y)),
  maxX: Math.max(...points.map((p) => p.x)),
  maxY: Math.max(...points.map((p) => p.y)),
});

const cm = (mm: number, unit: string) => `${(mm / 10).toFixed(1)} ${unit}`;

/**
 * Lays the deel pattern out on one true-size sheet (SVG, 1 unit = 1 mm, width/height in mm): the body quarter on the
 * left, and under its sleeve a column with the notes, calibration square and the collar. Pure: the same SVG is shown,
 * downloaded and printed.
 */
export function deelPatternSheet({ pattern, input, fit, text }: SheetInput): DeelSheet {
  const margin = DEEL_PATTERN_SETTINGS.sheetMargin;
  const [body, collar] = pattern.pieces;
  const bodyPoints = [...body.cut, ...body.lines.flatMap((line) => line.points)];
  const box = bounds(bodyPoints);
  const origin = { x: margin + LEFT_ROOM - box.minX, y: margin + TOP_ROOM - box.minY };

  const seamSide = Math.max(...body.cut.filter((p) => p.y > box.maxY - 60).map((p) => p.x));
  const columnX = origin.x + seamSide + DEEL_PATTERN_SETTINGS.columnGap;
  const underSleeve = Math.max(...body.cut.filter((p) => origin.x + p.x >= columnX - 10).map((p) => p.y));
  const columnY = origin.y + underSleeve + 50;

  const notes = svgSheetNotes({ input, fit, pattern, text }, columnX, columnY, NOTES_WIDTH);
  const collarBox = bounds(collar.cut);
  const collarLabelY = columnY + notes.height + 20;
  const collarOrigin = { x: columnX - collarBox.minX, y: collarLabelY + 22 - collarBox.minY };

  const [length, half, sleeve, collarDim] = pattern.dimensions;
  const shift = (point: Point, by: Point) => ({ x: point.x + by.x, y: point.y + by.y });
  const dims = [
    svgDimension(shift(length.from, { x: -15, y: 0 }), shift(length.to, { x: -15, y: 0 }), `${text.dims.length} ${cm(length.value, text.unit)}`, 0),
    svgDimension(shift(half.from, { x: 0, y: -16 }), shift(half.to, { x: 0, y: -16 }), `${text.dims.half} ${cm(half.value, text.unit)}`, 0),
    svgDimension(shift(sleeve.from, { x: 0, y: -30 }), shift(sleeve.to, { x: 0, y: -30 }), `${text.dims.sleeve} ${cm(sleeve.value, text.unit)}`, 0),
  ].join("");
  const collarDims = svgDimension(collarDim.from, collarDim.to, `${text.dims.collar} ${cm(collarDim.value, text.unit)}`, 18);

  const width = Math.ceil(Math.max(origin.x + box.maxX, columnX + NOTES_WIDTH) + margin);
  const height = Math.ceil(Math.max(origin.y + box.maxY, collarOrigin.y + collarBox.maxY + 20) + margin);
  const engerEnd = body.lines.find((line) => line.label === "enger")?.points.at(-1)?.y ?? 280;
  const bodyLabel = { x: 45, y: engerEnd + 25, width: half.value - 70, nameSize: 9 };

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}mm" height="${height}mm" viewBox="0 0 ${width} ${height}" font-family="Inter, Arial, sans-serif">`,
    `<rect width="${width}" height="${height}" fill="#ffffff"/>`,
    `<g transform="translate(${origin.x.toFixed(1)} ${origin.y.toFixed(1)})">${svgPiece(body, text, bodyLabel)}${dims}</g>`,
    notes.svg,
    `<g transform="translate(${collarOrigin.x.toFixed(1)} ${collarOrigin.y.toFixed(1)})">${svgPiece(collar, text, { x: 0, y: collarBox.minY - 24, width: NOTES_WIDTH, nameSize: 6 })}${collarDims}</g>`,
    `</svg>`,
  ].join("");
  return { svg, width, height };
}
