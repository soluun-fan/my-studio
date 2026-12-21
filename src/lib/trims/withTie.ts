import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { segmentPolyline } from "@/lib/sewing/segmentPolyline";
import type { FreePiece } from "@/types/freePiece";
import type { PickedSegment } from "@/types/outlineEdits";
import type { DraftedPattern, GarmentSpec, Point } from "@/types/pattern";
import type { Seam } from "@/types/sewing";

/** A tie's finished size (cm): a narrow strip, its grain down its length; cut with the garment's seam allowance all round (D-64). */
const TIE_WIDTH_CM = 2;
const TIE_LENGTH_CM = 40;
/** Most drawn pieces a garment may have, as `freePiecesSchema` allows. */
const MOST_PIECES = 24;

/**
 * A tie added ready-made (trims, owner 2026-12-17): a strip drawn at `at` on the sheet, cut with the garment's seam allowance (its
 * long edges and free end pressed under and edgestitched, D-64), its top end sewn to the middle of the
 * picked edge (a user seam, C1), so in 3D it hangs from there. Two ties on facing edges are tied by the user, as in CLO. One spec
 * change, so one undo step. Undefined when the edge is not on the pattern, is shorter than the tie is wide, or no piece is left.
 */
export function withTie(spec: GarmentSpec, pattern: DraftedPattern, edge: PickedSegment, at: Point, name: string): GarmentSpec | undefined {
  const piece = pattern.pieces.find(({ id }) => id === edge.piece);
  const segment = piece && outlineSegments(piece)[edge.index];
  const length = segment ? polylineLength(segmentPolyline(segment.from, segment.segment)) : 0;
  const drawn = spec.freePieces ?? [];
  if (!segment || length < TIE_WIDTH_CM * 1.5 || drawn.length >= MOST_PIECES) return undefined;
  const id: FreePiece["id"] = `free-${Math.max(0, ...drawn.map((one) => Number(one.id.slice("free-".length)))) + 1}`;
  const line = (x: number, y: number) => ({ kind: "line" as const, to: { x: at.x + x, y: at.y + y } });
  const tie: FreePiece = {
    id, name, cut: "single", grainAngle: 0, allowance: Math.min(5, spec.style.seamAllowance), start: at, trim: { kind: "tie" },
    outline: [line(TIE_WIDTH_CM, 0), line(TIE_WIDTH_CM, TIE_LENGTH_CM), line(0, TIE_LENGTH_CM), line(0, 0)],
  };
  const half = TIE_WIDTH_CM / 2 / length, added = spec.seams?.added ?? [];
  let n = 1;
  while (added.some((seam) => seam.id === `user-${n}`)) n++;
  // The tie's top (s1, drawn left to right) on the edge's middle, walked the other way, as two pieces' edges meet face to face.
  const seam: Seam = {
    id: `user-${n}`, from: "user",
    a: [{ piece: edge.piece, from: { segment: edge.index, at: 0.5 - half }, to: { segment: edge.index, at: 0.5 + half } }],
    b: [{ piece: id, from: { segment: 0, at: 1 }, to: { segment: 0, at: 0 }, isBackwards: true }],
  };
  return { ...spec, freePieces: [...drawn, tie], seams: { added: [...added, seam], removed: spec.seams?.removed ?? [] } };
}
