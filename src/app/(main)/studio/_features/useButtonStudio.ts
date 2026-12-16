"use client";

import type { ButtonStyle } from "@/types/buttons";
import type { FreePiece } from "@/types/freePiece";
import type { DraftedPattern, GarmentKind } from "@/types/pattern";
import { useButtonTool } from "./useButtonTool";
import { useButtons } from "./useButtons";

/** Everything the button tool, its panel and the 3D buttons share (G1), handed down by `ButtonsContext`. */
export type ButtonStudio = ReturnType<typeof useButtonStudio>;

/**
 * The garment's buttons and buttonholes with the 2D tool that makes them, and the pattern they lie on (with the grain turn of
 * drawn pieces). Style edits go to the button picked, and become the style of the next one too.
 */
export function useButtonStudio(kind: GarmentKind, shouldRestore: boolean, pattern: DraftedPattern, freePieces: readonly FreePiece[] = []) {
  const store = useButtons(kind, shouldRestore);
  const tool = useButtonTool(store);
  const picked = store.buttons.find(({ id }) => id === tool.selected) ?? null;
  const pickedHole = store.holes.find(({ id }) => id === tool.selected) ?? null;
  const changeStyle = (style: Partial<ButtonStyle>) => {
    tool.setStyle((current) => ({ ...current, ...style }));
    if (picked) store.changeButton(picked.id, style);
  };
  const remove = (id: string) => { store.remove(id); if (tool.selected === id) tool.select(null); };
  return { ...store, remove, tool, picked, pickedHole, changeStyle, pattern, freePieces };
}
