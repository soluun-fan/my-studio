"use client";

import type { Dispatch, SetStateAction } from "react";
import { addedPointMoved } from "@/lib/pattern/addedPointMoved";
import { addedPointNameOf } from "@/lib/pattern/addedPointNameOf";
import { addedPointPlaced } from "@/lib/pattern/addedPointPlaced";
import { addedPointRemoved } from "@/lib/pattern/addedPointRemoved";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { GarmentSpec, Point } from "@/types/pattern";
import type { ClothPieceId } from "@/types/freePiece";
import type { PartShape } from "@/types/outlineEdits";
import { withPieceOutlineEdits } from "./withPieceOutlineEdits";
import { withPointMoved } from "./withPointMoved";
import { withSeamsFollowed } from "./withSeamsFollowed";

/**
 * The 2D edit tool's outline actions (CLO's Edit Pattern, Add Point, Edit Curve Point): move a point (a drafted one keeps its
 * offset in `pointMoves`; an added one in `outlineEdits`, and putting it back deletes it), add a point on a part where the user
 * clicked, and bend, straighten or reset a part. Each is one spec change, so one undo step. Seams sewn by hand follow points
 * added and removed (`withSeamsFollowed`).
 */
export function useOutlineEdits(setSpec: Dispatch<SetStateAction<GarmentSpec>>) {
  const movePoint = (piece: ClothPieceId, point: string, offset: Point | null) => setSpec((prev) => {
    if (!addedPointNameOf(point)) return withPointMoved(prev, piece, point, offset);
    const own = prev.outlineEdits?.[piece];
    // Removing an added point re-cuts the outline: seams sewn on it move with it.
    return offset ? withPieceOutlineEdits(prev, piece, addedPointMoved(own, point, offset)) : withSeamsFollowed(prev, withPieceOutlineEdits(prev, piece, addedPointRemoved(own, point)));
  });
  const addPoint = (piece: ClothPieceId, partKey: string, along: number) => setSpec((prev) => {
    // The piece with its points moved but neither its outline edited nor its size scaled: what the edits are measured on.
    const base = draftPattern({ ...prev, outlineEdits: undefined, pieceScales: undefined }).pieces.find(({ id }) => id === piece);
    return base ? withSeamsFollowed(prev, withPieceOutlineEdits(prev, piece, addedPointPlaced(base, prev.outlineEdits?.[piece], partKey, along))) : prev;
  });
  const shapePart = (piece: ClothPieceId, partKey: string, shape: PartShape | null) => setSpec((prev) => {
    const own = prev.outlineEdits?.[piece];
    const shapes = { ...own?.shapes };
    if (shape) shapes[partKey] = shape;
    else delete shapes[partKey];
    return withPieceOutlineEdits(prev, piece, { ...own, shapes });
  });
  return { movePoint, addPoint, shapePart };
}
