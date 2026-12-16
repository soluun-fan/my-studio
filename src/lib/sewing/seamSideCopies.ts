import type { FreePiece } from "@/types/freePiece";
import type { GarmentPiece } from "@/types/garment";
import type { DraftedPattern, Point } from "@/types/pattern";
import type { SeamSide } from "@/types/sewing";
import { edgeLoopOf } from "./edgeLoopOf";
import { pointOnOutline } from "./pointOnOutline";

/** A seam side's span found on one cut piece: its index in the design, from where to where round its outline (m), and which way. */
export type SideCopy = { piece: number; from: number; to: number; isBackwards: boolean };

/** How far (m) a span's end may lie off a cut piece's outline and still be on it (the 2D and 3D outlines are sampled alike). */
const ON_OUTLINE_M = 0.005;

/** A drawn piece's outline is turned onto its grain before it is cut (`freeGarmentPieces`): the same turn for a point on it. */
const onGrain = (point: Point, start: Point, degrees: number): Point => {
  if (!degrees) return point;
  const angle = (-degrees * Math.PI) / 180, x = point.x - start.x, y = point.y - start.y;
  return { x: start.x + x * Math.cos(angle) - y * Math.sin(angle), y: start.y + x * Math.sin(angle) + y * Math.cos(angle) };
};

/**
 * Every cut piece a seam side means, with its span located on that piece: a piece cut twice gives both cut pieces, one cut on
 * the fold both its halves (the right half walks the other way). `copy` keeps only the left or right one. Empty when the span
 * cannot be found (the piece is gone, or its outline changed under the seam).
 */
export function seamSideCopies(side: SeamSide, pieces: readonly GarmentPiece[], pattern: DraftedPattern, freePieces: readonly FreePiece[] = []): SideCopy[] {
  const drawn = pattern.pieces.find(({ id }) => id === side.piece);
  if (!drawn) return [];
  const grain = freePieces.find(({ id }) => id === side.piece)?.grainAngle ?? 0;
  const ends = [side.from, side.to].map((at) => pointOnOutline(drawn.start, drawn.outline, at));
  if (!ends[0] || !ends[1]) return [];
  const [from, to] = ends.map((point) => onGrain(point!, drawn.start, grain));
  const copies = pieces.flatMap((piece, index): (SideCopy & { distance: number })[] => {
    if (piece.pieceId !== side.piece) return [];
    const loop = edgeLoopOf(piece.edges);
    const at = (mirror: 1 | -1) => {
      const [a, b] = [from, to].map((point) => loop.locate({ x: (point.x * mirror) / 100, y: point.y / 100 }));
      return { piece: index, from: a.position, to: b.position, distance: Math.max(a.distance, b.distance) };
    };
    const isBackwards = Boolean(side.isBackwards);
    if (drawn.cut === "fold") return [{ ...at(1), isBackwards }, { ...at(-1), isBackwards: !isBackwards }];
    const [plain, mirrored] = [at(1), at(-1)];
    return [{ ...(plain.distance <= mirrored.distance ? plain : mirrored), isBackwards }];
  });
  const found = copies.filter(({ distance }) => distance <= ON_OUTLINE_M).map(({ piece, from, to, isBackwards }) => ({ piece, from, to, isBackwards }));
  if (side.copy === "left") return found.slice(0, 1);
  if (side.copy === "right") return found.slice(1, 2);
  return found;
}
