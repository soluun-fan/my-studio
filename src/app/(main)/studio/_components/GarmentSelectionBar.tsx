import { pieceActionsOf } from "../_features/pieceActionsOf";
import { useCommandStates } from "../_features/useCommandStates";
import { usePieceActionRunner } from "../_features/usePieceActionRunner";
import { useUndoNotice } from "../_features/useUndoNotice";
import SelectionBar from "./SelectionBar";
import UndoNoticeToast from "./UndoNoticeToast";

/**
 * The 3D window's contextual toolbar, at the top of the stage under the hint: the picked piece's name and what can be done to it
 * there (copy, put back in place, hide or delete); "deleted · Undo" after a delete. A part being shaped has its own bar (`ShapeBar`).
 */
export default function GarmentSelectionBar({ label }: { label: string | null }) {
  const states = useCommandStates(), notice = useUndoNotice();
  const run = usePieceActionRunner(label ?? "", notice, () => undefined);
  return (
    <>
      {label && <SelectionBar piece={label} actions={pieceActionsOf(states, "3d", false)} onAction={run} className="pointer-events-auto" />}
      {label && pieceActionsOf(states, "3d", false).length === 0 && <p className="rounded-full bg-accent px-3 py-1 text-[13px] font-semibold text-accent-ink">{label}</p>}
      <UndoNoticeToast notice={notice} className="" />
    </>
  );
}
