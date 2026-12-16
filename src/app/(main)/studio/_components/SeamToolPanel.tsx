import { Undo2 } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { Seam } from "@/types/sewing";

type SeamToolPanelProps = { mode: "segment" | "free"; seams: readonly Seam[]; onRemove: (id: string) => void };

/** The 2D window's panel for the sewing tools (C1): how to sew with the one in use, how many seams are sewn, unpick the last. */
export default function SeamToolPanel({ mode, seams, onRemove }: SeamToolPanelProps) {
  const { toolbar: t } = useDictionary();
  const last = seams.at(-1);
  return (
    <div className="absolute top-3 left-3 z-10 w-64 space-y-2 rounded-lg border border-line bg-surface/95 p-3 text-[12px] shadow-lg backdrop-blur">
      <p>{t.sewHint[mode]}</p>
      <p className="text-ink-2">{fillTemplate(t.seamCount, { n: String(seams.length) })}</p>
      {last && (
        <button type="button" onClick={() => onRemove(last.id)}
          className="flex items-center gap-1.5 rounded-md border border-line px-2 py-1 font-medium hover:bg-surface-2">
          <Undo2 className="size-3.5" aria-hidden /> {t.unpickSeam}
        </button>
      )}
    </div>
  );
}
