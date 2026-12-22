import type { ClothPieceId } from "@/types/freePiece";
import type { PiecePlacement } from "@/types/pattern";
import { pieceActionsOf, type PieceAction } from "../_features/pieceActionsOf";
import { useCommandStates } from "../_features/useCommandStates";
import { usePieceActionRunner } from "../_features/usePieceActionRunner";
import { usePieceAnchor } from "../_features/usePieceAnchor";
import { useUndoNotice } from "../_features/useUndoNotice";
import SelectionBar from "./SelectionBar";
import UndoNoticeToast from "./UndoNoticeToast";

type PieceSelectionBarProps = {
  /** The 2D window's frame the bar floats in (positioned), with the sheet inside it. */
  frame: HTMLElement | null;
  piece: { id: ClothPieceId; label: string; placement: PiecePlacement | undefined; canPlace: boolean } | null;
  onPlace: (id: ClothPieceId, next: PiecePlacement) => void;
  /** Hidden while a drawing or sewing tool is in use: those clicks belong to the tool. */
  isOff: boolean;
};

const STILL: PiecePlacement = { x: 0, y: 0, rotation: 0, flip: false };

/** The 2D window's contextual toolbar: floats just above the picked piece and follows it; says "deleted · Undo" after a delete. */
export default function PieceSelectionBar({ frame, piece, onPlace, isOff }: PieceSelectionBarProps) {
  const states = useCommandStates(), notice = useUndoNotice();
  const anchor = usePieceAnchor(frame, isOff ? null : piece?.id ?? null);
  const place = (action: PieceAction) => {
    if (!piece) return;
    const at = piece.placement ?? STILL;
    if (action.key === "flip") onPlace(piece.id, { ...at, flip: !at.flip });
    if (action.key === "turn") onPlace(piece.id, { ...at, rotation: ((at.rotation + 90 + 540) % 360) - 180 });
  };
  const run = usePieceActionRunner(piece?.label ?? "", notice, place);
  return (
    <>
      {piece && anchor && (
        <SelectionBar piece={piece.label} actions={pieceActionsOf(states, "2d", piece.canPlace)} onAction={run}
          className="absolute -translate-x-1/2" style={{ left: anchor.left, top: anchor.top }} />
      )}
      <UndoNoticeToast notice={notice} />
    </>
  );
}
