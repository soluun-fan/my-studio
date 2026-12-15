"use client";

import type { Dispatch, SetStateAction } from "react";
import type { FreePiece, FreePieceId } from "@/types/freePiece";
import type { GarmentSpec, OutlineSegment, Point } from "@/types/pattern";
import { nextFreePieceId } from "./nextFreePieceId";
import { withoutFreePiece } from "./withoutFreePiece";

/** What the user can change on a drawn piece in its panel. */
export type FreePieceChange = Partial<Pick<FreePiece, "name" | "cut" | "grainAngle" | "allowance">>;

/**
 * Pieces drawn by hand in the 2D window (CLO's polygon, rectangle and ellipse tools): add one from a drawn outline (named from
 * `nameOf(n)`, cut once, straight grain, the garment's seam allowance), change its name, cut, grain or allowance, delete it.
 * Each is one spec change, so one undo step; `add` returns the new piece's id so it can be selected.
 */
export function useFreePieces(spec: GarmentSpec, setSpec: Dispatch<SetStateAction<GarmentSpec>>) {
  const add = (shape: { start: Point; outline: OutlineSegment[] }, nameOf: (n: number) => string): FreePieceId => {
    const id = nextFreePieceId(spec.freePieces);
    const piece: FreePiece = { id, ...shape, cut: "single", grainAngle: 0, allowance: spec.style.seamAllowance, name: nameOf(Number(id.slice(5))) };
    setSpec((prev) => ({ ...prev, freePieces: [...(prev.freePieces ?? []), piece] }));
    return id;
  };
  const change = (id: FreePieceId, patch: FreePieceChange) =>
    setSpec((prev) => ({ ...prev, freePieces: prev.freePieces?.map((piece) => (piece.id === id ? { ...piece, ...patch } : piece)) }));
  const remove = (id: FreePieceId) => setSpec((prev) => withoutFreePiece(prev, id));
  return { add, change, remove };
}
