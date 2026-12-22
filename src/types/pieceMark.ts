import type { Point } from "./pattern";

/** Which drafted line a mark is: its caption comes from the dictionary (`pattern.marks`). */
export type PieceMarkLabel = "enger" | "backNeck" | "collarJoin";

/**
 * A drafted line drawn inside a piece that is not its outline: a line to cut on some layers only, or a style line (the
 * deel's энгэр and back neck on its quarter, DT9 p.25, DT11 p.97). Open polyline, the piece's cm frame.
 */
export type PieceMark = { points: Point[]; label: PieceMarkLabel; /** The caption ends left of the middle point (a mark at a piece's right edge). */ isCaptionLeft?: true };
