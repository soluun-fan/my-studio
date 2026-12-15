import type { ClothPieceId } from "./freePiece";
import type { Point } from "./pattern";

/** A point added on a drafted outline segment (CLO's Add Point): `t` of the way along it (0–1), then moved `by` cm. */
export type AddedPoint = { t: number; by: Point };

/** A part of a drafted segment (between its corners and added points) bent by hand (handles `c1` / `c2` cm from its chord's thirds) or made straight. */
export type PartShape = { kind: "curve"; c1: Point; c2: Point } | { kind: "line" };

/**
 * One piece's outline edits. `added`: by the drafted segment's key (the name of its start point, `outlineVertices`), the points
 * added on it in order along it. `shapes`: by part key, `<segment key>/<n>`, n counting the parts of that segment from its start.
 */
export type PieceOutlineEdits = { added?: Record<string, AddedPoint[]>; shapes?: Record<string, PartShape> };

/** An outline edge picked with the edit tool: its piece and its place in the piece's outline (`outlineSegments`). */
export type PickedSegment = { piece: ClothPieceId; index: number };

export type OutlineEdits = Partial<Record<ClothPieceId, PieceOutlineEdits>>;
