import { pieceCount } from "@/lib/pattern/pieceCount";
import type { DraftedPattern, Notch, PatternPiece, Point } from "@/types/pattern";
import { flattenOutline } from "@/lib/pattern/flattenOutline";

/** Depth of a slit notch (mm), cut in from the boundary. */
const NOTCH_DEPTH_MM = 6;
/** Two notches stand this far apart (mm), as `NotchMark` draws them. */
const DOUBLE_NOTCH_MM = 6;
/** A boundary point that turns by more than this (degrees) is a turn point (layer 2), else a curve point (layer 3). */
const TURN_DEGREES = 20;
const TEXT_MM = 5;

/** cm with y down → DXF mm with y up, as group-code text. */
const xy = (p: Point) => `10\n${(p.x * 10).toFixed(3)}\n20\n${(-p.y * 10).toFixed(3)}\n30\n0.0`;
const point = (layer: number, p: Point) => `0\nPOINT\n8\n${layer}\n${xy(p)}`;
const line = (layer: number, a: Point, b: Point) =>
  `0\nLINE\n8\n${layer}\n${xy(a)}\n11\n${(b.x * 10).toFixed(3)}\n21\n${(-b.y * 10).toFixed(3)}\n31\n0.0`;
const text = (layer: number, at: Point, value: string) => `0\nTEXT\n8\n${layer}\n${xy(at)}\n40\n${TEXT_MM}\n1\n${value}`;
const polyline = (layer: number, points: Point[], closed: boolean) =>
  [`0\nPOLYLINE\n8\n${layer}\n66\n1\n70\n${closed ? 1 : 0}\n10\n0.0\n20\n0.0\n30\n0.0`, ...points.map((p) => `0\nVERTEX\n8\n${layer}\n${xy(p)}`), `0\nSEQEND\n8\n${layer}`].join("\n");

/** Where the ray from `from` along `way` first meets the polygon, or null. */
function hit(polygon: Point[], from: Point, way: Point): Point | null {
  let best = Infinity;
  polygon.forEach((a, k) => {
    const b = polygon[(k + 1) % polygon.length], ex = b.x - a.x, ey = b.y - a.y;
    const det = way.x * -ey + way.y * ex;
    if (Math.abs(det) < 1e-12) return;
    const dx = a.x - from.x, dy = a.y - from.y;
    const t = (dx * -ey + dy * ex) / det, s = (way.x * dy - way.y * dx) / det;
    if (t >= 0 && s >= 0 && s <= 1 && t < best) best = t;
  });
  return best < Infinity ? { x: from.x + way.x * best, y: from.y + way.y * best } : null;
}

/** A notch as AAMA slit lines (layer 4): from the boundary, straight in across the allowance. */
function notchLines(piece: PatternPiece, { at, angle, count }: Notch): string[] {
  const along = { x: Math.cos(angle), y: Math.sin(angle) }, out = { x: along.y, y: -along.x };
  const shifts = count === 2 ? [-DOUBLE_NOTCH_MM / 20, DOUBLE_NOTCH_MM / 20] : [0];
  return shifts.map((shift) => {
    const on = { x: at.x + along.x * shift, y: at.y + along.y * shift };
    const edge = hit(piece.cutPoints, on, out) ?? { x: on.x + out.x * piece.allowance, y: on.y + out.y * piece.allowance };
    const depth = NOTCH_DEPTH_MM / 10;
    return line(4, edge, { x: edge.x - out.x * depth, y: edge.y - out.y * depth });
  });
}

/** Boundary points as turn points (layer 2) or curve points (layer 3), so the receiving CAD keeps corners sharp. */
function boundaryPoints(cut: Point[]): string[] {
  return cut.map((p, k) => {
    const a = cut[(k + cut.length - 1) % cut.length], b = cut[(k + 1) % cut.length];
    const turn = Math.abs(Math.atan2((p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x), (p.x - a.x) * (b.x - p.x) + (p.y - a.y) * (b.y - p.y)));
    return point(turn > (TURN_DEGREES * Math.PI) / 180 ? 2 : 3, p);
  });
}

function pieceBlock(piece: PatternPiece, style: string): string {
  const name = `${style}-${piece.id}`;
  const seam = flattenOutline(piece.start, piece.outline).points;
  const entities = [
    polyline(1, piece.cutPoints, true),
    ...boundaryPoints(piece.cutPoints),
    polyline(14, seam, true),
    line(7, piece.grainline.from, piece.grainline.to),
    ...piece.notches.flatMap((notch) => notchLines(piece, notch)),
    // Fold lines, knot places, pocket and patch places: AAMA internal lines (layer 8).
    ...(piece.guides ?? []).map((guide) => line(8, guide.from, guide.to)),
    ...(piece.marks ?? []).map((mark) => polyline(8, mark.points, false)),
    text(1, piece.labelAt, `Piece Name: ${piece.id}`),
    text(1, { x: piece.labelAt.x, y: piece.labelAt.y + 1 }, `Quantity: ${pieceCount(piece)}`),
    text(1, { x: piece.labelAt.x, y: piece.labelAt.y + 2 }, `Material: SELF`),
    // Interfacing cut to the same shape (the deel's outer collar, D-95): a second material line, not a second self piece.
    ...(piece.interfacing ? [text(1, { x: piece.labelAt.x, y: piece.labelAt.y + 3 }, `Interfacing Quantity: ${piece.interfacing}`)] : []),
  ];
  // A piece cut on the fold carries its fold as the mirror line (layer 6), so the CAD can open it out.
  let at = piece.start;
  for (const segment of piece.outline) {
    if (segment.onFold) entities.push(line(6, at, segment.to));
    at = segment.to;
  }
  return [`0\nBLOCK\n8\n1\n2\n${name}\n70\n0\n10\n0.0\n20\n0.0\n30\n0.0\n3\n${name}`, ...entities, `0\nENDBLK\n8\n1`].join("\n");
}

const LAYERS = [1, 2, 3, 4, 6, 7, 8, 14];

/**
 * The drafted pattern as an AAMA / ASTM D6673 DXF file (plan I3), ASCII, R12 entities, millimetres, y up: one BLOCK per piece
 * with its boundary (cut line, layer 1) and its turn / curve points (2, 3), sew line (14), grain line (7), slit notches (4),
 * fold as mirror line (6), guides and drafted internal lines (8: fold lines, knot and pocket places, the deel's энгэр and back neck) and piece text ("Piece Name:", "Quantity:"); each block placed as on the 2D sheet. Pieces are as
 * drafted, sizes are not graded (made to measure: one size).
 */
export function patternDxf(pattern: DraftedPattern, style: string, created = new Date()): string {
  const safeStyle = style.replace(/[^A-Za-z0-9_-]/g, "_") || "uran";
  const header = `0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1009\n9\n$INSUNITS\n70\n4\n0\nENDSEC`;
  const layers = LAYERS.map((layer) => `0\nLAYER\n2\n${layer}\n70\n0\n62\n7\n6\nCONTINUOUS`).join("\n");
  const tables = `0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLAYER\n70\n${LAYERS.length}\n${layers}\n0\nENDTAB\n0\nENDSEC`;
  const blocks = `0\nSECTION\n2\nBLOCKS\n${pattern.pieces.map((piece) => pieceBlock(piece, safeStyle)).join("\n")}\n0\nENDSEC`;
  const inserts = pattern.pieces.map((piece) => {
    const place = { x: piece.origin.x - piece.bounds.minX, y: piece.origin.y - piece.bounds.minY };
    return `0\nINSERT\n8\n1\n2\n${safeStyle}-${piece.id}\n${xy(place)}`;
  });
  const styleText = [
    `Style Name: ${safeStyle}`, `Creation Date: ${created.toISOString().slice(0, 10)}`, "Author: Uran", "Sample Size: 1", "Units: METRIC",
  ].map((value, k) => text(1, { x: 0, y: -(k + 1) * 1.2 }, value));
  const entities = `0\nSECTION\n2\nENTITIES\n${[...styleText, ...inserts].join("\n")}\n0\nENDSEC`;
  return [header, tables, blocks, entities, "0\nEOF\n"].join("\n");
}
