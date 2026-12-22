import { Copy, EyeOff, FlipHorizontal2, Move, PenTool, RotateCcw, RotateCw, Scissors, SquareSplitHorizontal, Trash2 } from "lucide-react";
import type { CSSProperties } from "react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { PieceAction, PieceActionKey } from "../_features/pieceActionsOf";

const ICONS: Record<PieceActionKey, typeof Move> = {
  move: Move, editPoints: PenTool, flip: FlipHorizontal2, turn: RotateCw, mirror: SquareSplitHorizontal, duplicate: Copy,
  cut: Scissors, resetPlace: RotateCcw, hide: EyeOff, delete: Trash2,
};

type SelectionBarProps = { piece: string; actions: PieceAction[]; onAction: (action: PieceAction) => void; style?: CSSProperties; className?: string };

/**
 * The contextual toolbar beside the selection (as in Figma or a painting app): each action the studio has for the picked piece,
 * an icon and a short word, its full name and shortcut on hover. Pressing it never reaches the canvas under it.
 */
export default function SelectionBar({ piece, actions, onAction, style, className = "" }: SelectionBarProps) {
  const t = useDictionary().selection.bar;
  if (actions.length === 0) return null;
  return (
    <div role="toolbar" aria-label={fillTemplate(t.label, { piece })} style={style} onPointerDown={(event) => event.stopPropagation()}
      className={`z-20 flex w-max items-center gap-0.5 rounded-lg border border-line bg-surface/95 p-1 shadow-lg backdrop-blur ${className}`}>
      <span className="max-w-28 truncate px-1.5 text-[11px] font-semibold text-ink-3 uppercase">{piece}</span>
      {actions.map((action) => {
        const Icon = ICONS[action.key];
        const hint = `${t.hints[action.key]}${action.shortcut ? ` (${action.shortcut})` : ""}`;
        return (
          <button key={action.key} type="button" title={hint} aria-label={hint} aria-pressed={action.isOn} onClick={() => onAction(action)}
            className={`flex h-8 min-w-11 flex-col items-center justify-center rounded-md px-1.5 text-[10px] leading-none font-medium whitespace-nowrap transition ${action.isOn ? "bg-accent text-accent-ink" : action.isDanger ? "text-ink-2 hover:bg-surface-2 hover:text-bad" : "text-ink-2 hover:bg-surface-2 hover:text-ink"}`}>
            <Icon className="mb-0.5 size-3.5" aria-hidden />{t.actions[action.key]}
          </button>
        );
      })}
    </div>
  );
}
