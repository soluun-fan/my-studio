import type { Dictionary } from "@/types/i18n";
import type { MenuSpec } from "@/types/workspace";
import type { HistoryControls } from "./editHistoryStep";
import { undoLabels } from "./undoLabels";

/** CLO's Edit menu: Undo and Redo name the edit they step through, greyed out when there is none. */
export function editMenu(history: HistoryControls, text: Dictionary["history"]): MenuSpec {
  const labels = undoLabels(history, text);
  return {
    label: text.edit,
    items: [
      { label: labels.undo, shortcut: "Ctrl+Z", disabled: !history.undoPart, onSelect: history.undo },
      { label: labels.redo, shortcut: "Ctrl+Shift+Z", disabled: !history.redoPart, onSelect: history.redo },
    ],
  };
}
