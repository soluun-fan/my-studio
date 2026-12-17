import { Scissors } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { CutMode } from "@/types/cutPiece";
import type { InternalLine } from "@/types/internalLines";
import { useInternalLineTool } from "../_features/useInternalLineTool";

const MODES: CutMode[] = ["cut", "cutAndSew"];

/**
 * Cut and Cut & Sew for the picked cut line (B9, CLO's): greyed on drafted pieces and mirrored copies, with the reason; a refused
 * cut says why in words.
 */
export default function CutLineActions({ line }: { line: InternalLine }) {
  const { internalLines: t } = useDictionary();
  const studio = useInternalLineTool();
  if (!studio) return null;
  const block = studio.cutBlock(line), canCut = block === null;
  const why = block ? t.refusals[block] : undefined;
  const refusal = studio.cutOutcome?.line === line.id ? studio.cutOutcome.refusal : null;
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap gap-1" role="group" aria-label={t.uses.cut}>
        {MODES.map((mode) => (
          <button key={mode} type="button" disabled={!canCut} title={why} onClick={() => studio.cut(line.id, mode)}
            className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-0.5 font-medium hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-50">
            <Scissors className="size-3.5" aria-hidden />{mode === "cut" ? t.cut : t.cutAndSew}
          </button>
        ))}
      </div>
      {!canCut && why && <p className="text-ink-2">{why}</p>}
      {refusal && <p role="alert" className="text-bad">{t.refusals[refusal]}</p>}
    </div>
  );
}
