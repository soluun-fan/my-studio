import { Trash2 } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useStudioSettings } from "../_features/useStudioSettings";
import type { FreePiece } from "@/types/freePiece";
import type { FreePieceChange } from "../_features/useFreePieces";
import TransformField from "./TransformField";

type FreePiecePanelProps = { piece: FreePiece; onChange: (change: FreePieceChange) => void; onDelete: () => void };

/** The selected drawn piece (CLO's Property Editor for a pattern piece): its name, cut once or as a pair, grain, allowance; delete it. */
export default function FreePiecePanel({ piece, onChange, onDelete }: FreePiecePanelProps) {
  const dictionary = useDictionary(), text = dictionary.drawing, { units } = useStudioSettings(), perUnit = units === "in" ? 2.54 : 1;
  const title = fillTemplate(text.pieceTitle, { piece: piece.name ?? piece.id });
  return (
    <section aria-label={title} className="absolute top-3 left-3 z-10 w-60 rounded-lg border border-line bg-surface/95 p-3 text-[12px] shadow-lg backdrop-blur">
      <h3 className="mb-2 font-semibold">{title}</h3>
      <label className="flex flex-col gap-0.5">
        <span className="text-[10.5px] text-ink/70">{text.name}</span>
        <input value={piece.name ?? ""} maxLength={40} onChange={(event) => onChange({ name: event.target.value })}
          className="w-full rounded border border-line bg-surface-2 px-1.5 py-1" />
      </label>
      <label className="mt-2 flex items-center gap-2">
        <input type="checkbox" checked={piece.cut === "pair"} onChange={(event) => onChange({ cut: event.target.checked ? "pair" : "single" })} />
        <span>{text.pair}</span>
      </label>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <TransformField label={text.grain} value={piece.grainAngle} step={5} min={-180} max={180} onChange={(grainAngle) => onChange({ grainAngle })} />
        <TransformField label={fillTemplate(text.allowance, { unit: dictionary.pattern.units[units] })} value={piece.allowance / perUnit} step={units === "in" ? 0.125 : 0.5} min={0} max={5 / perUnit} onChange={(allowance) => onChange({ allowance: allowance * perUnit })} />
      </div>
      <p className="mt-2 text-[11px] text-ink/60">{text.fallNote}</p>
      <button type="button" onClick={onDelete} className="mt-2 flex items-center gap-1.5 rounded-md border border-line px-2 py-1 text-[12px] text-bad hover:bg-surface-2">
        <Trash2 className="size-3.5" aria-hidden />{text.delete}
      </button>
    </section>
  );
}
