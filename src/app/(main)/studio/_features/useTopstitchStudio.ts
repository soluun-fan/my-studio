"use client";

import type { FreePiece } from "@/types/freePiece";
import type { DraftedPattern, GarmentKind } from "@/types/pattern";
import type { TopstitchStyle } from "@/types/trims";
import { useTopstitchTool } from "./useTopstitchTool";
import { useTopstitches } from "./useTopstitches";

/** Everything the topstitch tool, its panel and the 3D threads share (G3), handed down by `TopstitchContext`. */
export type TopstitchStudio = ReturnType<typeof useTopstitchStudio>;

/**
 * The garment's topstitches with the 2D tool that makes them, and the pattern they lie on (with the grain turn of drawn pieces,
 * which the cloth is cut on). Style edits go to the topstitch picked, and become the style of the next one too.
 */
export function useTopstitchStudio(kind: GarmentKind, shouldRestore: boolean, pattern: DraftedPattern, freePieces: readonly FreePiece[] = []) {
  const store = useTopstitches(kind, shouldRestore);
  const tool = useTopstitchTool(pattern, store.add);
  const picked = store.stitches.find(({ id }) => id === tool.selected) ?? null;
  const changeStyle = (style: Partial<TopstitchStyle>) => {
    tool.setStyle((current) => ({ ...current, ...style }));
    if (picked) store.change(picked.id, style);
  };
  const remove = (id: string) => { store.remove(id); if (tool.selected === id) tool.select(null); };
  return { ...store, remove, tool, picked, changeStyle, pattern, freePieces };
}
