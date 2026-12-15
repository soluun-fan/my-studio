import type { DxfPattern, DxfPiece } from "@/types/dxf";
import type { Point } from "@/types/pattern";

type Entity = { type: string; layer: string; points: Point[]; text?: string; closed: boolean };

/** cm per drawing unit by `$INSUNITS` (1 inch, 4 mm, 5 cm, 6 m). */
const CM_PER_UNIT: Record<number, number> = { 1: 2.54, 4: 0.1, 5: 1, 6: 100 };

/** Group-code / value pairs of an ASCII DXF. */
function pairsOf(content: string): [number, string][] {
  const lines = content.split(/\r?\n/);
  const pairs: [number, string][] = [];
  for (let k = 0; k + 1 < lines.length; k += 2) pairs.push([Number(lines[k].trim()), lines[k + 1].trim()]);
  return pairs;
}

/** Reads the entities of one run of pairs (a block's or the ENTITIES section's), joining POLYLINE + VERTEX … SEQEND. */
function entitiesOf(pairs: [number, string][]): Entity[] {
  const found: Entity[] = [];
  let current: Entity | null = null, open: Entity | null = null, x = 0;
  const finish = () => {
    if (current && current.type !== "VERTEX" && current.type !== "SEQEND") found.push(current);
    if (current?.type === "VERTEX" && open) open.points.push(...current.points);
  };
  for (const [code, value] of pairs) {
    if (code === 0) {
      finish();
      if (value === "SEQEND") open = null;
      current = { type: value, layer: "", points: [], closed: false };
      if (value === "POLYLINE") open = current;
      continue;
    }
    if (!current) continue;
    if (code === 8) current.layer = value;
    else if (code === 10 || code === 11) x = Number(value);
    else if (code === 20 || code === 21) {
      if (current.type === "POLYLINE" && code === 20) continue; // the polyline's own 10/20 is a dummy
      current.points.push({ x, y: Number(value) });
    } else if (code === 1) current.text = value;
    else if (code === 70 && (current.type === "POLYLINE" || current.type === "LWPOLYLINE")) current.closed = (Number(value) & 1) === 1;
  }
  finish();
  return found;
}

/** A closed polyline's points without the repeated last one. */
const ring = (points: Point[]) => (points.length > 1 && points[0].x === points.at(-1)!.x && points[0].y === points.at(-1)!.y ? points.slice(0, -1) : points);

function distanceToRing(p: Point, polygon: Point[]): number {
  let best = Infinity;
  polygon.forEach((a, k) => {
    const b = polygon[(k + 1) % polygon.length], ex = b.x - a.x, ey = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / (ex * ex + ey * ey || 1)));
    best = Math.min(best, Math.hypot(p.x - a.x - ex * t, p.y - a.y - ey * t));
  });
  return best;
}

function pieceOf(name: string, entities: Entity[], toCm: (p: Point) => Point): DxfPiece | null {
  const outlines = entities.filter((e) => e.layer === "1" && (e.type === "POLYLINE" || e.type === "LWPOLYLINE") && e.points.length >= 3);
  if (outlines.length === 0) return null;
  const area = (points: Point[]) => Math.abs(points.reduce((s, p, k) => { const q = points[(k + 1) % points.length]; return s + p.x * q.y - q.x * p.y; }, 0));
  const cut = ring(outlines.reduce((a, b) => (area(b.points) > area(a.points) ? b : a)).points).map(toCm);
  const textOf = (label: string) => entities.find((e) => e.text?.toLowerCase().startsWith(label))?.text?.slice(label.length).trim();
  const lineOn = (layer: string) => {
    const found = entities.find((e) => e.layer === layer && e.points.length >= 2);
    return found ? ([toCm(found.points[0]), toCm(found.points.at(-1)!)] as [Point, Point]) : undefined;
  };
  const seam = entities.find((e) => e.layer === "14" && e.points.length >= 3);
  const notches = entities.filter((e) => e.layer === "4" && e.points.length > 0).map((e) => {
    const ends = e.points.map(toCm);
    return ends.reduce((a, b) => (distanceToRing(b, cut) < distanceToRing(a, cut) ? b : a));
  });
  const quantity = Number.parseInt(textOf("quantity:") ?? "", 10);
  return {
    name: textOf("piece name:") || name,
    quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : 1,
    cut,
    ...(seam ? { seam: ring(seam.points).map(toCm) } : {}),
    ...(lineOn("7") ? { grain: lineOn("7") } : {}),
    ...(lineOn("6") ? { mirror: lineOn("6") } : {}),
    notches,
  };
}

/**
 * Reads the pattern pieces of an AAMA / ASTM D6673 DXF file (plan I3; lane 1's B13 import turns them into free pieces): one
 * piece per BLOCK with a boundary on layer 1, or, in a file without blocks, per closed layer-1 polyline. Units from the
 * file's "Units:" text or `$INSUNITS`; returned in cm, y down. Bulges (arcs in polylines) are read as straight lines.
 */
export function readPatternDxf(content: string): DxfPattern {
  const pairs = pairsOf(content);
  const unitsAt = pairs.findIndex(([code, value]) => code === 9 && value === "$INSUNITS");
  const declared = pairs.find(([code, value]) => code === 1 && /^units:/i.test(value))?.[1];
  const units = declared && /english/i.test(declared) ? "english" : "metric";
  const insUnits = unitsAt >= 0 ? Number(pairs[unitsAt + 1][1]) : NaN;
  const scale = declared ? (units === "english" ? 2.54 : 0.1) : CM_PER_UNIT[insUnits] ?? 0.1;
  const toCm = (p: Point): Point => ({ x: p.x * scale, y: -p.y * scale });
  const pieces: DxfPiece[] = [];
  let blockStart = -1, blockName = "";
  pairs.forEach(([code, value], k) => {
    if (code === 0 && value === "BLOCK") [blockStart, blockName] = [k, pairs.slice(k).find(([c]) => c === 2)?.[1] ?? `piece-${pieces.length + 1}`];
    if (code === 0 && value === "ENDBLK" && blockStart >= 0) {
      const piece = pieceOf(blockName, entitiesOf(pairs.slice(blockStart + 1, k)), toCm);
      if (piece) pieces.push(piece);
      blockStart = -1;
    }
  });
  if (pieces.length > 0) return { pieces, units };
  const all = entitiesOf(pairs);
  const outlines = all.filter((e) => e.layer === "1" && (e.type === "POLYLINE" || e.type === "LWPOLYLINE") && e.points.length >= 3);
  outlines.forEach((outline, k) => {
    // Notches, lines and text lying within the outline's box (and a little round it) belong to it.
    const xs = outline.points.map((p) => p.x), ys = outline.points.map((p) => p.y);
    const margin = 0.02 * Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    const inBox = (p: { x: number; y: number }) =>
      p.x >= Math.min(...xs) - margin && p.x <= Math.max(...xs) + margin && p.y >= Math.min(...ys) - margin && p.y <= Math.max(...ys) + margin;
    const own = all.filter((e) => e === outline || (!outlines.includes(e) && e.points.length > 0 && e.points.every(inBox)));
    const piece = pieceOf(`piece-${k + 1}`, own, toCm);
    if (piece) pieces.push(piece);
  });
  return { pieces, units };
}
