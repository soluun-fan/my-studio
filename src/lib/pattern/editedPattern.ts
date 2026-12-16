import type { DraftedPattern, GarmentSpec, PatternPiece, PointMoves } from "@/types/pattern";
import type { ClothPieceId } from "@/types/freePiece";
import type { OutlineEdits } from "@/types/outlineEdits";
import { edgeEndIndex } from "./edgeEndIndex";
import { edgeLength } from "./edgeLength";
import { outlineEditedDraft } from "./outlineEditedDraft";
import { finishPiece } from "./finishPiece";
import { flattenOutline } from "./flattenOutline";
import { movedDraft } from "./movedDraft";
import { polylineLength } from "./polylineLength";
import { scaledDraft } from "./scaledDraft";

/** Pieces sewn to each other, and the edges they are sewn along. */
const PAIRS: [ClothPieceId, ClothPieceId][] = [["front", "back"], ["skirtFront", "skirtBack"], ["pantsFront", "pantsBack"]];
const SEWN = ["shoulder", "side", "inseam"];
/** How much longer (cm) one piece's edge is than the other's. */
const gap = (one: PatternPiece, other: PatternPiece, edge: string) => edgeLength(one, edge) - edgeLength(other, edge);
const widthOf = (piece: PatternPiece) => piece.bounds.maxX - piece.bounds.minX;
const rightmost = (pieces: PatternPiece[]) => Math.max(...pieces.map((piece) => piece.origin.x + widthOf(piece)));
const lowest = (pieces: PatternPiece[]) => Math.max(...pieces.map((piece) => piece.origin.y + piece.bounds.maxY - piece.bounds.minY));

/** Pieces right of one that grew wider move right by as much, so the layout's rows do not overlap. */
function spreadOut(drafted: PatternPiece[], reshaped: PatternPiece[]): PatternPiece[] {
  const growth = reshaped.map((piece, k) => ({ x: drafted[k].origin.x, grew: Math.max(0, widthOf(piece) - widthOf(drafted[k])) }));
  return reshaped.map((piece) => {
    const shift = growth.reduce((sum, { x, grew }) => (x < piece.origin.x ? sum + grew : sum), 0);
    return shift > 0 ? { ...piece, origin: { ...piece.origin, x: piece.origin.x + shift } } : piece;
  });
}

const capLength = (sleeve: PatternPiece) => polylineLength(flattenOutline(sleeve.start, sleeve.outline.slice(0, edgeEndIndex(sleeve.outline, 1) + 1)).points);

/**
 * The drafted pattern with outline points moved by hand (`PointMoves`): each moved piece re-finished (cut line, bounds) where it
 * lay, and the seam checks measured again on the moved pieces, so an edit that leaves sewn seams unequal is reported rather
 * than hidden: `seamMismatch` grows by how far the edit put front and back seams out from the draft (a difference the draft
 * meant, as a trouser back's longer inside leg, is not counted), and armhole and sleeve cap are measured again. Pieces scaled
 * by hand (`scales`) are scaled after their points are moved and outlines edited (`edits`: added points, bends), and checked the same way.
 */
export function editedPattern(pattern: DraftedPattern, moves: PointMoves, scales: GarmentSpec["pieceScales"] = {}, edits: OutlineEdits = {}): DraftedPattern {
  const scaleOf = (id: ClothPieceId) => scales[id] ?? 1;
  const isEdited = (id: ClothPieceId) => Object.keys(edits[id]?.added ?? {}).length > 0 || Object.keys(edits[id]?.shapes ?? {}).length > 0;
  const moved = (id: ClothPieceId) => Object.keys(moves[id] ?? {}).length > 0 || scaleOf(id) !== 1 || isEdited(id);
  if (!pattern.pieces.some((piece) => moved(piece.id))) return pattern;
  const reshape = (piece: PatternPiece) => scaledDraft(outlineEditedDraft(movedDraft(piece, moves[piece.id] ?? {}), edits[piece.id]), scaleOf(piece.id));
  const reshaped = pattern.pieces.map((piece) => (moved(piece.id) ? { ...finishPiece(reshape(piece), piece.allowance), origin: piece.origin } : piece));
  const pieces = spreadOut(pattern.pieces, reshaped);
  const before = (id: ClothPieceId) => pattern.pieces.find((piece) => piece.id === id);
  const after = (id: ClothPieceId) => pieces.find((piece) => piece.id === id);

  const mismatches = PAIRS.flatMap(([a, b]) => {
    const [one, other, was, wasOther] = [after(a), after(b), before(a), before(b)];
    if (!one || !other || !was || !wasOther) return [];
    const drafted = a === "front" ? pattern.seamMismatch : 0;
    if (!moved(a) && !moved(b)) return [drafted];
    return [drafted + Math.max(...SEWN.map((edge) => Math.abs(gap(one, other, edge) - gap(was, wasOther, edge))))];
  });
  const armholeChange = (["front", "back"] as const).reduce((sum, id) => {
    const [was, now] = [before(id), after(id)];
    return was && now && pattern.armholeLength > 0 ? sum + edgeLength(now, "armhole") - edgeLength(was, "armhole") : sum;
  }, 0);
  const [sleeveWas, sleeveNow] = [before("sleeve"), after("sleeve")];
  const capChange = sleeveWas && sleeveNow && pattern.sleeveCapLength > 0 ? capLength(sleeveNow) - capLength(sleeveWas) : 0;
  // The sheet keeps its margins round pieces that grew.
  return {
    ...pattern,
    pieces,
    width: pattern.width + Math.max(0, rightmost(pieces) - rightmost(pattern.pieces)),
    height: pattern.height + Math.max(0, lowest(pieces) - lowest(pattern.pieces)),
    armholeLength: pattern.armholeLength + armholeChange,
    sleeveCapLength: pattern.sleeveCapLength + capChange,
    seamMismatch: Math.max(0, ...mismatches),
  };
}
