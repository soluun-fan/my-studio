import { Plus, Scissors } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import { zipperOfSeam } from "@/lib/trims/zipperOfSeam";
import type { GarmentSpec } from "@/types/pattern";
import type { TrimSelection } from "@/types/studioTrims";
import type { useTrimActions } from "../_features/useTrimActions";

type Props = { spec: GarmentSpec; selection: TrimSelection; actions: ReturnType<typeof useTrimActions> };

export default function ZipperControls({ spec, selection, actions }: Props) {
  const dictionary = useDictionary(), t = dictionary.toolbox;
  const seams = (spec.seams?.added ?? []).filter(({ id }) => zipperOfSeam(spec, id));
  const nameOf = (id: typeof selection.pattern.pieces[number]["id"]) => pieceLabel(selection.pattern.pieces.find((piece) => piece.id === id) ?? { id }, dictionary.pattern.pieces);
  const canAdd = Boolean(actions.states["sew.zipper"]?.isEnabled);
  return (
    <section aria-label={t.zippers} className="space-y-3">
      <h3 className="text-sm font-semibold">{t.zippers}</h3>
      <p className="text-xs leading-relaxed text-ink-2">{t.zipperHint}</p>
      <label className="block space-y-2 text-xs font-semibold">
        <span>{t.chooseSeam}</span>
        <select value={seams.some(({ id }) => id === selection.seam) ? selection.seam ?? "" : ""} disabled={!seams.length}
          onChange={(event) => { selection.pickSeam(event.target.value || null); actions.showPattern(); }}
          className="min-h-10 w-full rounded-md border border-line bg-surface-2 px-2 font-normal text-ink disabled:opacity-45">
          <option value="">{t.seamPlaceholder}</option>
          {seams.map((seam, index) => <option key={seam.id} value={seam.id}>{index + 1}. {nameOf(seam.a[0].piece)} ↔ {nameOf(seam.b[0].piece)}</option>)}
        </select>
      </label>
      {!seams.length && <p className="rounded-md border border-line bg-surface-2 p-3 text-xs leading-relaxed text-ink-2">{t.noSeams}</p>}
      <button type="button" onClick={() => actions.pickTool("sew.segment")} className="flex min-h-9 items-center gap-2 text-xs text-accent-strong hover:underline"><Scissors className="size-3.5" aria-hidden />{t.createSeam}</button>
      <button type="button" disabled={!canAdd} onClick={() => actions.add("sew.zipper")}
        className="flex min-h-10 w-full items-center justify-center gap-2 rounded-md bg-accent px-3 text-xs font-semibold text-accent-ink enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40">
        <Plus className="size-3.5" aria-hidden />{t.addZipper}
      </button>
      {(spec.zippers?.length ?? 0) > 0 && <div className="space-y-2 rounded-md border border-line p-3">
        <p className="text-xs text-ink-2">{t.zipperCount.replace("{n}", String(spec.zippers?.length))}</p>
        <button type="button" onClick={() => actions.pickTool("sew.zipperClosed")} className="min-h-9 rounded-md border border-line px-3 text-xs font-medium hover:bg-surface-2">
          {actions.states["sew.zipperClosed"]?.isChecked ? t.openZippers : t.closeZippers}
        </button>
      </div>}
    </section>
  );
}
