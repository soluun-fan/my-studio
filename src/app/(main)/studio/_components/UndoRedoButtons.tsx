import { Redo2, Undo2 } from "lucide-react";
import ToolButton from "@/components/workspace/ToolButton";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { HistoryControls } from "../_features/editHistoryStep";
import { undoLabels } from "../_features/undoLabels";

/** Undo and redo in the menu bar, each naming the edit it steps through; greyed out when there is none. */
export default function UndoRedoButtons({ history }: { history: HistoryControls }) {
  const labels = undoLabels(history, useDictionary().history);
  return (
    <span className="flex items-center max-md:gap-3">
      <ToolButton label={labels.undo} shortcut="Ctrl+Z" disabled={!history.undoPart} onClick={history.undo}>
        <Undo2 className="size-4" aria-hidden />
      </ToolButton>
      <ToolButton label={labels.redo} shortcut="Ctrl+Shift+Z" disabled={!history.redoPart} onClick={history.redo}>
        <Redo2 className="size-4" aria-hidden />
      </ToolButton>
    </span>
  );
}
