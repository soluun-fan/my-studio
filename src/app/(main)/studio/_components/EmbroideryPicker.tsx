import { Trash2 } from "lucide-react";
import { type Dispatch, type SetStateAction, useState } from "react";
import { GRAPHIC } from "@/lib/graphics/graphicSettings";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { withEmbroidery } from "@/lib/prints/withEmbroidery";
import type { GarmentSpec, PatternPiece } from "@/types/pattern";
import type { KheeId } from "@/types/prints";

type EmbroideryPickerProps = { spec: GarmentSpec; setSpec: Dispatch<SetStateAction<GarmentSpec>>; piece: PatternPiece; hex: string };

const KHEE: KheeId[] = ["olzii", "khas", "alkhan", "oroolt", "tumenNaslan", "roundel"];

/** Embroider an хээ on the selected piece (D-72), and the piece's embroideries with a way to take one off; each is one undo step. */
export default function EmbroideryPicker({ spec, setSpec, piece, hex }: EmbroideryPickerProps) {
  const t = useDictionary().prints;
  const [khee, setKhee] = useState<KheeId>("olzii");
  const marks = (spec.graphics ?? []).filter((graphic) => graphic.piece === piece.id && graphic.motif);
  const isFull = (spec.graphics?.length ?? 0) >= GRAPHIC.most;
  return (
    <div className="space-y-2 border-t border-line pt-3" data-embroidery="true" title={t.embroideryHint}>
      <p className="text-[11px] text-ink-3">{t.embroidery}</p>
      <div className="flex gap-2">
        <select aria-label={t.embroidery} value={khee} onChange={(event) => setKhee(event.target.value as KheeId)}
          className="min-w-0 flex-1 rounded-md border border-line-strong bg-surface-2 px-2 py-1.5 text-[13px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent">
          {KHEE.map((each) => <option key={each} value={each}>{t.khee[each]}</option>)}
        </select>
        <button type="button" disabled={isFull} onClick={() => setSpec((current) => withEmbroidery(current, piece, khee, hex, t.khee[khee]))}
          className="rounded-md bg-accent px-3 text-[13px] font-semibold text-accent-ink transition hover:brightness-105 disabled:opacity-40">{t.embroider}</button>
      </div>
      {isFull && <p className="text-[11px] text-warn">{t.embroideryFull}</p>}
      {marks.map((mark) => (
        <div key={mark.id} className="flex items-center gap-2 text-[12px] text-ink">
          <span className="flex-1 truncate">{fillTemplate(t.markSize, { name: mark.name, width: mark.width.toFixed(1) })}</span>
          <button type="button" aria-label={`${t.remove}: ${mark.name}`} onClick={() => setSpec((current) => ({ ...current, graphics: current.graphics?.filter(({ id }) => id !== mark.id) }))}
            className="rounded p-1 text-ink-2 hover:bg-surface-2 hover:text-ink"><Trash2 className="size-3.5" aria-hidden /></button>
        </div>
      ))}
    </div>
  );
}
