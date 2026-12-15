import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { Dictionary } from "@/types/i18n";
import type { HistoryControls } from "./editHistoryStep";

/** The undo and redo labels: what each would change, or the plain word when there is nothing to step to. */
export function undoLabels(history: HistoryControls, text: Dictionary["history"]) {
  return {
    undo: history.undoPart ? fillTemplate(text.undoWhat, { part: text.parts[history.undoPart] }) : text.undo,
    redo: history.redoPart ? fillTemplate(text.redoWhat, { part: text.parts[history.redoPart] }) : text.redo,
  };
}
