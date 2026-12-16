import { Eye, EyeOff, Lock, LockOpen } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { isFreePieceId } from "@/lib/pattern/isFreePieceId";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import type { ClothPieceId } from "@/types/freePiece";
import type { PieceFlags } from "@/types/pieceFlags";

type PieceListProps = {
  pieces: { id: ClothPieceId; name?: string }[];
  selected: ClothPieceId[];
  onSelect: (piece: ClothPieceId, isAdding: boolean) => void;
  flags: PieceFlags;
  onHide: (piece: ClothPieceId) => void;
  onLock: (piece: ClothPieceId) => void;
  /** Renames a drawn piece (drafted pieces keep the drafting's names). */
  onRename: (piece: ClothPieceId, name: string) => void;
};

const icon = "grid size-6 place-items-center rounded text-ink-2 hover:bg-surface-3 hover:text-ink";

/** The Object Browser's pattern pieces: click to select (in 2D and 3D too), rename a drawn one, hide it from the views, lock it on the sheet. */
export default function PieceList({ pieces, selected, onSelect, flags, onHide, onLock, onRename }: PieceListProps) {
  const t = useDictionary(), b = t.browser;
  return (
    <ul className="space-y-0.5 p-2 text-[12.5px]">
      {pieces.map((piece) => {
        const name = pieceLabel(piece, t.pattern.pieces), flag = flags[piece.id] ?? {}, isSelected = selected.includes(piece.id);
        return (
          <li key={piece.id} aria-current={isSelected || undefined} className={`flex items-center gap-1 rounded-md px-1.5 py-1 ${isSelected ? "bg-select/15 ring-1 ring-select/60" : "hover:bg-surface-2"} ${flag.hidden ? "opacity-50" : ""}`}>
            {isFreePieceId(piece.id) && isSelected ? (
              <input aria-label={fillTemplate(b.rename, { name })} defaultValue={name} maxLength={40} onBlur={(event) => event.target.value.trim() && event.target.value !== name && onRename(piece.id, event.target.value.trim())}
                onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()} className="min-w-0 flex-1 rounded border border-line bg-surface-2 px-1 py-0.5" />
            ) : (
              <button type="button" onClick={(event) => onSelect(piece.id, event.shiftKey)} className="min-w-0 flex-1 truncate text-left">{name}</button>
            )}
            <button type="button" className={`${icon} ${flag.hidden ? "text-accent-strong" : ""}`} aria-pressed={Boolean(flag.hidden)} aria-label={fillTemplate(flag.hidden ? b.show : b.hide, { name })} title={fillTemplate(flag.hidden ? b.show : b.hide, { name })} onClick={() => onHide(piece.id)}>
              {flag.hidden ? <EyeOff className="size-3.5" aria-hidden /> : <Eye className="size-3.5" aria-hidden />}
            </button>
            <button type="button" className={`${icon} ${flag.locked ? "text-accent-strong" : ""}`} aria-pressed={Boolean(flag.locked)} aria-label={fillTemplate(flag.locked ? b.unlock : b.lock, { name })} title={fillTemplate(flag.locked ? b.unlock : b.lock, { name })} onClick={() => onLock(piece.id)}>
              {flag.locked ? <Lock className="size-3.5" aria-hidden /> : <LockOpen className="size-3.5" aria-hidden />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
