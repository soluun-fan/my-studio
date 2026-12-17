import { draftPattern } from "@/lib/pattern/draftPattern";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { CutMode, CutRefusal, CutResult } from "@/types/cutPiece";
import type { FreePiece, FreePieceId } from "@/types/freePiece";
import type { InternalLine } from "@/types/internalLines";
import type { GarmentSpec } from "@/types/pattern";
import type { Seam } from "@/types/sewing";
import { cutAllowances } from "./cutAllowances";
import { cutEnds } from "./cutEnds";
import { cutHalves } from "./cutHalves";
import { cutInternalLines } from "./cutInternalLines";
import { cutMirrorSide } from "./cutMirrorSide";
import { cutMirrors } from "./cutMirrors";
import { cutRequestSchema } from "./cutRequestSchema";
import { cutSeamSide } from "./cutSeamSide";
import { segmentPolyline } from "./segmentPolyline";

/** As many drawn pieces as a design may have (`freePiecesSchema`), and the smallest half (cm²) a cut may leave. */
const MOST_PIECES = 24, LEAST_AREA = 1;

const refused = (reason: CutRefusal): CutResult => ({ isCut: false, reason });
const shoelace = (points: { x: number; y: number }[]) =>
  Math.abs(points.reduce((sum, p, i) => { const q = points[(i + 1) % points.length]; return sum + p.x * q.y - q.x * p.y; }, 0)) / 2;
function without<T>(record: Partial<Record<string, T>> | undefined, key: string): Partial<Record<string, T>> | undefined {
  if (!record || !(key in record)) return record;
  const rest = { ...record };
  delete rest[key];
  return Object.keys(rest).length ? rest : undefined;
}

/** Particle distances (D1) with each new piece taking the one of the piece it was cut from or mirrors. */
function withParticles(particles: GarmentSpec["pieceParticles"], from: readonly (readonly [string, string])[]): GarmentSpec["pieceParticles"] {
  if (!particles) return particles;
  const copied = from.flatMap(([old, made]) => (particles[old as FreePieceId] === undefined ? [] : [[made, particles[old as FreePieceId]]]));
  return { ...particles, ...Object.fromEntries(copied) };
}

/**
 * CLO's Cut and Cut & Sew (B9) on a drawn piece: the spec with the piece replaced by the two halves its `use: "cut"` line splits
 * it into, cut from its outline as edited (point moves, outline edits and scale are baked in and dropped). The larger half keeps
 * the piece's id, the other takes the next free one; both keep its cut, grain and allowance. Seams, allowances set per edge and
 * other internal lines go to the half holding them; Cut & Sew also sews the two cut edges together (seam `cut~<line id>`), the
 * same points meeting, so the garment keeps its shape. Refused, with the reason, when the line cannot split the piece.
 */
export function cutPieceAlong(spec: GarmentSpec, line: InternalLine["id"], mode: CutMode): CutResult {
  if (!cutRequestSchema.safeParse({ line, mode }).success) return refused("bad-request");
  const cutLine = spec.internalLines?.find(({ id }) => id === line);
  if (!cutLine) return refused("no-such-line");
  if (cutLine.use !== "cut") return refused("not-a-cut-line");
  const free = spec.freePieces?.find(({ id }) => id === cutLine.piece);
  const piece = free && draftPattern(spec).pieces.find(({ id }) => id === free.id);
  if (!free || !piece || !spec.freePieces) return refused("not-a-drawn-piece");
  if (free.mirror) return refused("linked-mirror");
  const mirrors = spec.freePieces.filter(({ mirror }) => mirror?.of === free.id);
  if (spec.freePieces.length + 1 + mirrors.length > MOST_PIECES) return refused("too-many-pieces");
  const ends = cutEnds(piece.start, piece.outline, cutLine);
  if ("reason" in ends) return refused(ends.reason);
  const halves = cutHalves(piece.start, piece.outline, ends, cutLine.path);
  const areas = halves.map(({ start, outline }) => shoelace(flattenOutline(start, outline).points));
  if (Math.min(...areas) < LEAST_AREA) return refused("half-too-small");
  const next = Math.max(...spec.freePieces.map(({ id }) => Number(id.slice("free-".length)))) + 1;
  const kept = areas[0] >= areas[1] ? 0 : 1;
  const ids: [FreePieceId, FreePieceId] = kept === 0 ? [free.id, `free-${next}`] : [`free-${next}`, free.id];
  const drawn = halves.map((half, h): FreePiece => ({
    ...free, id: ids[h], start: half.start, outline: half.outline, ...(free.name && { name: `${free.name} ${h === kept ? 1 : 2}` }),
  }));
  const froms = piece.outline.map((_, k) => (k === 0 ? piece.start : piece.outline[k - 1].to));
  const lengths = piece.outline.map((segment, k) => polylineLength(segmentPolyline(froms[k], segment)));
  // Each linked mirror (B7) stays the kept half's; the other half gets a new mirror, ids after the new half's.
  const mirrorIds = mirrors.map(({ id }, i) => ({ id, ids: ids.map((half): FreePieceId => (half === free.id ? id : `free-${next + 1 + i}`)) }));
  const moved = (sides: Seam["a"]) => sides.flatMap((side) => {
    const mirror = mirrorIds.find(({ id }) => id === side.piece);
    return mirror ? cutMirrorSide(side, mirror.id, mirror.ids, free.id, halves, ids, lengths) : cutSeamSide(side, free.id, halves, ids, lengths);
  });
  const added = (spec.seams?.added ?? []).map((seam) => ({ ...seam, a: moved(seam.a), b: moved(seam.b) }));
  const taken = new Set(added.map(({ id }) => id));
  const seamId = [`cut~${line}`, ...Array.from({ length: added.length }, (_, k) => `cut~${line}~${k + 2}`)].find((id) => !taken.has(id))!;
  const sewn: Seam | null = mode === "cutAndSew" ? {
    id: seamId, from: "user",
    a: [{ piece: ids[0], from: { segment: halves[0].cutFrom, at: 0 }, to: { segment: halves[0].outline.length - 1, at: 1 } }],
    b: [{ piece: ids[1], from: { segment: halves[1].outline.length - 1, at: 1 }, to: { segment: halves[1].cutFrom, at: 0 }, isBackwards: true }],
  } : null;
  const halfAllowances = cutAllowances(piece, spec.allowances?.[free.id], halves, drawn);
  const allowances = { ...without(spec.allowances, free.id), ...Object.fromEntries(ids.flatMap((id, h) => (halfAllowances[h] ? [[id, halfAllowances[h]]] : []))) };
  const order = [...spec.freePieces.filter(({ id }) => id !== free.id)];
  order.splice(spec.freePieces.indexOf(free), 0, drawn[kept], drawn[1 - kept]);
  const cut: GarmentSpec = {
    ...spec,
    freePieces: cutMirrors(order, { ...free, start: piece.start }, [drawn[kept], drawn[1 - kept]], next + 1),
    pieceParticles: withParticles(spec.pieceParticles, [[free.id, ids[1 - kept]], ...mirrorIds.map(({ id, ids: pair }) => [id, pair[1 - kept]] as const)]),
    internalLines: cutInternalLines(spec.internalLines ?? [], free.id, line, halves, ids),
    pointMoves: without(spec.pointMoves, free.id), outlineEdits: without(spec.outlineEdits, free.id), pieceScales: without(spec.pieceScales, free.id),
    allowances: Object.keys(allowances).length ? allowances : undefined,
    seams: spec.seams || sewn ? { added: sewn ? [...added, sewn] : added, removed: spec.seams?.removed ?? [] } : undefined,
  };
  // Fields left with nothing in them are left out, as in a spec that never had them.
  const cutSpec = Object.fromEntries(Object.entries(cut).filter(([, value]) => value !== undefined)) as GarmentSpec;
  return { isCut: true, spec: cutSpec, halves: [ids[kept], ids[1 - kept]], seam: sewn?.id ?? null };
}
