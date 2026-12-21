import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronsDownUp, ChevronsUpDown, RotateCcw, RotateCw, Undo2 } from "lucide-react";
import type { ReactNode } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { PieceMove } from "@/lib/garment/withMovedPiece";

type PieceMovePanelProps = {
  hasPiece: boolean; isMoved: boolean;
  step: { around: number; up: number; out: number; spin: number };
  onNudge: (move: PieceMove) => void; onReset: () => void;
};

const button = "grid size-8 place-items-center rounded-md border border-line hover:bg-surface-2 disabled:opacity-40";

/** The 3D window's Move piece panel (D9): nudges the selected piece round the body, up or down, out or in, or turns it; Reset puts it back. */
export default function PieceMovePanel({ hasPiece, isMoved, step, onNudge, onReset }: PieceMovePanelProps) {
  const t = useDictionary().arrangement.move;
  const nudge = (label: string, move: PieceMove, icon: ReactNode) => (
    <button type="button" className={button} title={label} aria-label={label} disabled={!hasPiece} onClick={() => onNudge(move)}>{icon}</button>
  );
  return (
    <div role="group" aria-label={t.title} className="absolute right-3 bottom-3 z-10 w-56 space-y-2 rounded-lg border border-line bg-surface/95 p-3 text-[12px] shadow-lg backdrop-blur">
      <p className="font-semibold">{t.title}</p>
      <p className="text-ink-2">{hasPiece ? t.hint : t.pickFirst}</p>
      <div className="grid grid-cols-4 gap-1.5">
        {nudge(t.left, { around: -step.around }, <ArrowLeft className="size-4" aria-hidden />)}
        {nudge(t.up, { up: step.up }, <ArrowUp className="size-4" aria-hidden />)}
        {nudge(t.down, { up: -step.up }, <ArrowDown className="size-4" aria-hidden />)}
        {nudge(t.right, { around: step.around }, <ArrowRight className="size-4" aria-hidden />)}
        {nudge(t.spinLeft, { spin: -step.spin }, <RotateCcw className="size-4" aria-hidden />)}
        {nudge(t.out, { out: step.out }, <ChevronsUpDown className="size-4" aria-hidden />)}
        {nudge(t.in, { out: -step.out }, <ChevronsDownUp className="size-4" aria-hidden />)}
        {nudge(t.spinRight, { spin: step.spin }, <RotateCw className="size-4" aria-hidden />)}
      </div>
      <button type="button" disabled={!isMoved} onClick={onReset} className="flex w-full items-center justify-center gap-1.5 rounded-md border border-line px-2 py-1 hover:bg-surface-2 disabled:opacity-40">
        <Undo2 className="size-3.5" aria-hidden />{t.reset}
      </button>
    </div>
  );
}
