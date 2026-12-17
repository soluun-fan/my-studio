"use client";

import type { Dispatch, SetStateAction } from "react";
import type { ClothPieceId } from "@/types/freePiece";
import type { InternalLine } from "@/types/internalLines";
import type { GarmentSpec, OutlineSegment, Point } from "@/types/pattern";

/** The next free id for an internal line, `line-1`, `line-2` …, never reused while the design holds it. */
const nextLineId = (lines: readonly InternalLine[]): InternalLine["id"] => {
  const taken = new Set(lines.map(({ id }) => id));
  let n = 1;
  while (taken.has(`line-${n}`)) n++;
  return `line-${n}`;
};

/** What the user can change on a line in its panel. */
export type InternalLineChange = Partial<Pick<InternalLine, "use" | "fold">>;

/**
 * Lines and shapes drawn inside pieces (`GarmentSpec.internalLines`, B4, CLO's internal line / polygon): add one (its id back, so
 * it can be picked), change what it is for, delete it. Each is one spec change, so one undo step; lines of a deleted piece go too.
 */
export function useInternalLines(setSpec: Dispatch<SetStateAction<GarmentSpec>>, current: readonly InternalLine[]) {
  const add = (piece: ClothPieceId, shape: { start: Point; path: OutlineSegment[]; isClosed: boolean }): InternalLine["id"] => {
    const id = nextLineId(current);
    setSpec((prev) => ({ ...prev, internalLines: [...(prev.internalLines ?? []), { id, piece, ...shape }] }));
    return id;
  };
  const change = (id: InternalLine["id"], patch: InternalLineChange) => setSpec((prev) => ({
    ...prev, internalLines: prev.internalLines?.map((line) => (line.id === id ? { ...line, ...patch } : line)),
  }));
  const remove = (id: InternalLine["id"]) => setSpec((prev) => {
    const internalLines = prev.internalLines?.filter((line) => line.id !== id);
    return { ...prev, internalLines: internalLines?.length ? internalLines : undefined };
  });
  return { add, change, remove };
}
