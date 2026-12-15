import type { ClothPieceId } from "./freePiece";

/** How a piece is shown and handled (plan A5, CLO's Object Browser): hidden from the 2D and 3D views, or locked against edits on the sheet. */
export type PieceFlag = { hidden?: boolean; locked?: boolean };

/** Flags by piece; a piece without one is shown and editable. */
export type PieceFlags = Partial<Record<ClothPieceId, PieceFlag>>;
