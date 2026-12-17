"use client";

import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { cutPieceAlong } from "@/lib/sewing/cutPieceAlong";
import type { CutMode, CutRefusal } from "@/types/cutPiece";
import type { FreePieceId } from "@/types/freePiece";
import type { InternalLine } from "@/types/internalLines";
import type { GarmentSpec } from "@/types/pattern";
import { useInternalLines } from "./useInternalLines";

/** Everything the internal line tool, its panel and the sheet share (B4), handed down by `InternalLinesContext`. */
export type InternalLineStudio = ReturnType<typeof useInternalLineStudio>;

/**
 * The design's internal lines, their edits and the line picked (the one the panel shows); removing the picked line unpicks it.
 * `cut` splits a drawn piece along a cut line (B9, Cut or Cut & Sew) as one undo step, or keeps why it was refused (`cutOutcome`).
 */
export function useInternalLineStudio(spec: GarmentSpec, setSpec: Dispatch<SetStateAction<GarmentSpec>>) {
  const lines = spec.internalLines ?? [];
  const store = useInternalLines(setSpec, lines);
  const [selected, select] = useState<InternalLine["id"] | null>(null);
  const picked = lines.find(({ id }) => id === selected) ?? null;
  const remove = (id: InternalLine["id"]) => { store.remove(id); if (id === selected) select(null); };
  const [cutOutcome, setCutOutcome] = useState<{ line: InternalLine["id"]; refusal: CutRefusal | null } | null>(null);
  // The two pieces the last cut made (the first keeps the old id), so what lives outside the spec, as fabric, can follow.
  const [lastCut, setLastCut] = useState<readonly [FreePieceId, FreePieceId] | null>(null);
  const cut = (id: InternalLine["id"], mode: CutMode) => {
    const result = cutPieceAlong(spec, id, mode);
    setCutOutcome({ line: id, refusal: result.isCut ? null : result.reason });
    if (!result.isCut) return;
    setSpec(result.spec);
    setLastCut(result.halves);
    select(null);
  };
  /** Why a line can't cut at all, before trying: only an open line on a drawn piece that is not a mirrored copy can (drafted pieces need a stored cut, not built yet). */
  const cutBlock = (line: InternalLine): CutRefusal | null => {
    const free = spec.freePieces?.find(({ id }) => id === line.piece);
    return line.use !== "cut" ? "not-a-cut-line" : line.isClosed ? "closed-shape" : !free ? "not-a-drawn-piece" : free.mirror ? "linked-mirror" : null;
  };
  return { lines, ...store, remove, selected, select, picked, cut, cutBlock, cutOutcome, lastCut };
}
