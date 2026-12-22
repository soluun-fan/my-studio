"use client";

import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { PieceAction } from "./pieceActionsOf";
import { useCommandStore } from "./useCommandStore";
import type { UndoNotice } from "./useUndoNotice";

/**
 * Runs a selection-bar action through the studio's own command: a tool already on goes back to Select; delete and hide say so,
 * with Undo beside it. `place` handles the actions that are not commands (flip, turn).
 */
export function usePieceActionRunner(piece: string, notice: UndoNotice, place: (action: PieceAction) => void) {
  const store = useCommandStore(), t = useDictionary().selection.bar;
  return (action: PieceAction) => {
    if (!action.command) return place(action);
    if (action.isOn) { store.run("tool.select"); return; }
    if (!store.run(action.command)) return;
    if (action.key === "delete" || action.key === "hide") notice.show(fillTemplate(t.done[action.key], { piece }));
  };
}
