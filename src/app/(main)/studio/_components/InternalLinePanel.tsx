import { Trash2 } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { InternalLineUse } from "@/types/internalLines";
import { DEFAULT_FOLD } from "@/lib/sewing/defaultFold";
import { useInternalLineTool } from "../_features/useInternalLineTool";
import CutLineActions from "./CutLineActions";
import FoldFields from "./FoldFields";

/** The uses offered: a guide, a fold (D4, folds in 3D) or a cut line (B9, Cut / Cut & Sew). */
const USES: InternalLineUse[] = ["guide", "fold", "cut"];
const pill = (isOn: boolean) => `rounded-md border px-2 py-0.5 font-medium ${isOn ? "border-accent bg-accent text-accent-ink" : "border-line hover:bg-surface-2"}`;

/** The 2D window's panel for the internal line tool (B4): how to draw, then the picked line's use (with its fold, D4) and a delete button. */
export default function InternalLinePanel() {
  const { internalLines: t } = useDictionary();
  const studio = useInternalLineTool();
  if (!studio) return null;
  const { lines, picked, change, remove } = studio;
  const use = picked?.use ?? "guide";
  return (
    <div className="absolute top-3 left-3 z-10 max-h-[calc(100%-1.5rem)] w-64 space-y-2 overflow-auto rounded-lg border border-line bg-surface/95 p-3 text-[12px] shadow-lg backdrop-blur">
      <p>{t.hint}</p>
      {studio.cutOutcome && !picked && studio.cutOutcome.refusal === null && <p role="status" className="text-ok">{t.cutDone}</p>}
      <p className="text-ink-2">{fillTemplate(t.count, { n: String(lines.length) })}{lines.length > 0 && !picked ? ` · ${t.pickHint}` : ""}</p>
      {picked && (
        <div className="space-y-1.5 border-t border-line pt-2">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold">{fillTemplate(t.picked, { n: String(lines.indexOf(picked) + 1) })}</p>
            <button type="button" aria-label={t.remove} title={t.remove} onClick={() => remove(picked.id)} className="rounded-md border border-line p-1 hover:bg-surface-2">
              <Trash2 className="size-3.5" aria-hidden />
            </button>
          </div>
          {USES.length > 1 && <div className="flex flex-wrap items-center gap-1" role="group" aria-label={t.use}>
            {USES.map((each) => (
              <button key={each} type="button" aria-pressed={use === each} onClick={() => change(picked.id, each === "fold" ? { use: "fold", fold: picked.fold ?? DEFAULT_FOLD } : { use: each === "guide" ? undefined : each })} className={pill(use === each)}>
                {t.uses[each]}
              </button>
            ))}
          </div>}
          <p className="text-ink-2">{t.useNote[use]}</p>
          {use === "cut" && <CutLineActions line={picked} />}
          {use === "fold" && <FoldFields fold={picked.fold ?? DEFAULT_FOLD} onChange={(fold) => change(picked.id, { fold })} />}
        </div>
      )}
    </div>
  );
}
