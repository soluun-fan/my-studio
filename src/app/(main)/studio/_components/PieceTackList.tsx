import { X } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import type { ClothPieceId } from "@/types/freePiece";
import type { Tack } from "@/types/layers";
import { tackTool } from "../_features/tackTool";
import { usePieceTacks } from "../_features/usePieceTacks";
import { useTackTool } from "../_features/useTackTool";

type PieceTackListProps = { piece: ClothPieceId; tacks?: Tack[]; names: { id: ClothPieceId; name?: string }[]; onChange: (tacks: Tack[]) => void };

const button = "rounded-md border border-line px-2 py-1 text-[12px] text-ink hover:bg-surface-2";

/**
 * The piece's tacks (plan D8, CLO's Tack): each point of it held to another piece, to the avatar, or pinned where it lay, with a
 * button to take it off. With the Tack tool on and a start picked on this piece, the other end can be the avatar or a pin here.
 */
export default function PieceTackList({ piece, tacks = [], names, onChange }: PieceTackListProps) {
  const t = useDictionary(), p = t.properties, tool = useTackTool();
  usePieceTacks(piece, tacks, onChange);
  const nameOf = (id: ClothPieceId) => pieceLabel(names.find((other) => other.id === id) ?? { id }, t.pattern.pieces);
  // A cut of a piece cut twice (`sleeveLeft`) reads as its side, as edges do.
  const sideOf = (cut?: string) => (cut?.endsWith("Left") ? `, ${p.edgeParts.left}` : cut?.endsWith("Right") ? `, ${p.edgeParts.right}` : "");
  const endOf = ({ to }: Tack) => ("piece" in to ? nameOf(to.piece) + sideOf(to.cut) : "avatar" in to ? p.tackAvatar : p.tackPin);
  const isStarted = tool.start?.piece === piece;
  return (
    <div className="space-y-1.5">
      <p className="text-[12px] text-ink-2">{p.tacks}</p>
      {tacks.map((tack, index) => (
        <div key={index} className="flex items-center justify-between gap-2 text-[12px] text-ink">
          <span className="truncate">{p.tackTo.replace("{x}", String(tack.at.x)).replace("{y}", String(tack.at.y)).replace("{end}", endOf(tack))}</span>
          <button type="button" aria-label={p.tackRemove} title={p.tackRemove} onClick={() => onChange(tacks.filter((_, k) => k !== index))} className="rounded p-0.5 text-ink-2 hover:bg-surface-2 hover:text-ink">
            <X className="size-3.5" aria-hidden />
          </button>
        </div>
      ))}
      {isStarted ? (
        <div className="space-y-1.5 rounded-md bg-select/10 p-2">
          <p className="text-[11px] text-ink-2">{p.tackStarted}</p>
          <div className="flex flex-wrap gap-1">
            <button type="button" className={button} onClick={() => tackTool.finish("avatar")}>{p.tackAvatar}</button>
            <button type="button" className={button} onClick={() => tackTool.finish("pin")}>{p.tackPin}</button>
            <button type="button" className={button} onClick={() => tackTool.cancel()}>{p.tackCancel}</button>
          </div>
        </div>
      ) : <p className="text-[11px] leading-relaxed text-ink-3">{tool.isOn ? p.tackPick : p.tackHint}</p>}
    </div>
  );
}
