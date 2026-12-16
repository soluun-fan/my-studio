import type { ClothPieceId } from "./freePiece";
import type { GarmentKind } from "./pattern";
import type { OutlineAt } from "./sewing";

/**
 * How a topstitch looks (plan G3): one, two or three rows of thread, the first `inset` cm in from the edge and the rest `gap` cm
 * further in each, stitches `stitchLength` mm long, a thread `thickness` mm thick in `colour` (#rrggbb). Render only: the
 * drape never reads it.
 */
export type TopstitchStyle = { rows: 1 | 2 | 3; inset: number; gap: number; stitchLength: number; thickness: number; colour: string };

/**
 * A topstitch along a span of one piece's outline, from `from` to `to` (walking the outline forwards unless `isBackwards`), the
 * same places a seam side names, so it stays on its edge when the piece is re-drafted to other measurements.
 */
export type Topstitch = TopstitchStyle & { id: `topstitch-${number}`; piece: ClothPieceId; from: OutlineAt; to: OutlineAt; isBackwards?: boolean };

/** The topstitches made on a garment, with the kind of garment they belong to (as the 2D layout is kept). */
export type SavedTopstitches = { kind: GarmentKind; stitches: Topstitch[] };

/** How the topstitch tool takes an edge: the whole segment clicked, or between two clicks (as segment and free sewing). */
export type TopstitchMode = "edge" | "free";
