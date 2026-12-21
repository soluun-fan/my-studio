import type { ClothPieceId } from "./freePiece";
import type { OutlineSegment, Point } from "./pattern";
import type { SeamFold } from "./garment";

/** What an internal line is for (B4): drawn only, a fold in 3D (D4, with `fold`), or where Cut / Cut & Sew splits the piece (B9). */
export type InternalLineUse = "guide" | "fold" | "cut";

/**
 * A line or shape drawn inside a piece (CLO's internal line / polygon, B4), cm in the piece's own frame (the frame of its `start` /
 * `outline`), so it moves, turns and mirrors with the piece. Open: a line; closed: a shape. `use` absent = a guide.
 */
export type InternalLine = {
  id: `line-${number}`; piece: ClothPieceId;
  start: Point; path: OutlineSegment[]; isClosed: boolean;
  use?: InternalLineUse; fold?: SeamFold;
};

/** A place on an internal line (topstitch ends, notches on lines): the line and how far along it by length (0–1). */
export type LineAt = { line: InternalLine["id"]; at: number };
