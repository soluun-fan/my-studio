import { MousePointer2, Plus } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { GarmentSpec } from "@/types/pattern";
import type { TrimSelection } from "@/types/studioTrims";
import { tieEdgeOptions } from "../_features/tieEdgeOptions";

type Props = { spec: GarmentSpec; selection: TrimSelection; canAdd: boolean; onEdit: () => void; onShowPattern: () => void; onAdd: () => void };

export default function TieControls({ spec, selection, canAdd, onEdit, onShowPattern, onAdd }: Props) {
  const dictionary = useDictionary(), t = dictionary.toolbox;
  const options = tieEdgeOptions(spec, selection.pattern, dictionary);
  return (
    <section aria-label={t.tie} className="space-y-3">
      <h3 className="text-sm font-semibold">{t.tie}</h3>
      <p className="text-xs leading-relaxed text-ink-2">{t.tieHint}</p>
      <label className="block space-y-2 text-xs font-semibold">
        <span>{t.chooseEdge}</span>
        <select value={selection.edge ? `${selection.edge.piece}:${selection.edge.index}` : ""}
          onChange={(event) => { const option = options.find(({ value }) => value === event.target.value); selection.pickEdge(option?.edge ?? null); onShowPattern(); }}
          className="min-h-10 w-full rounded-md border border-line bg-surface-2 px-2 font-normal text-ink">
          <option value="">{t.edgePlaceholder}</option>
          {options.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <button type="button" onClick={onEdit} className="flex min-h-9 items-center gap-2 text-xs text-accent-strong hover:underline">
        <MousePointer2 className="size-3.5" aria-hidden />{t.pickEdge}
      </button>
      <p className="text-xs leading-relaxed text-ink-2">{t.edgeHint}</p>
      <button type="button" aria-describedby="tie-requirement" disabled={!canAdd} onClick={onAdd}
        className="flex min-h-10 w-full items-center justify-center gap-2 rounded-md bg-accent px-3 text-xs font-semibold text-accent-ink enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40">
        <Plus className="size-3.5" aria-hidden />{t.addTie}
      </button>
      <p id="tie-requirement" className={`text-xs leading-relaxed ${canAdd ? "text-ok" : "text-ink-2"}`}>{canAdd ? t.tieReady : t.tieUnavailable}</p>
    </section>
  );
}
