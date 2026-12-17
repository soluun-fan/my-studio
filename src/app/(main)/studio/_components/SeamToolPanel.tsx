import { FlipHorizontal2, Undo2 } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { seamSourceId } from "@/lib/sewing/seamSourceId";
import type { Seam } from "@/types/sewing";
import SeamTypeFields from "./SeamTypeFields";

type SeamToolPanelProps = {
  mode: "segment" | "free"; seams: readonly Seam[];
  /** The side being made and its edges so far (C2, M:N), while a seam is half made. */
  making: { side: number; edges: number } | null;
  /** The seam clicked on, if any: the buttons act on it, else on the last seam sewn. */
  selected: string | null; onFlip: (id: string) => void; onUnpick: (id: string) => void;
  /** The seam's type and fold (D4). */
  onType: (id: string, change: Pick<Seam, "kind" | "fold">) => void;
};

const button = "flex items-center gap-1.5 rounded-md border border-line px-2 py-1 font-medium hover:bg-surface-2";

/**
 * The 2D window's panel for the sewing tools (C1, C3): how to sew with the one in use and how many seams are sewn; for the seam
 * clicked on (or else the last one), turn it over (its second side sewn the other way), unpick it, or set its type and fold (D4).
 */
export default function SeamToolPanel({ mode, seams, making, selected, onFlip, onUnpick, onType }: SeamToolPanelProps) {
  const { toolbar: t } = useDictionary();
  // A seam picked on a linked mirror is its source's copy: its buttons and fold edit the source, and the mirror follows.
  const index = selected ? seams.findIndex(({ id }) => id === seamSourceId(selected)) : seams.length - 1;
  const seam = seams[index];
  return (
    <div className="absolute top-3 left-3 z-10 w-64 space-y-2 rounded-lg border border-line bg-surface/95 p-3 text-[12px] shadow-lg backdrop-blur">
      <p>{t.sewHint[mode]}</p>
      <p className="text-ink-2">{fillTemplate(t.seamCount, { n: String(seams.length) })}</p>
      {making && <p className="font-semibold text-accent-strong">{fillTemplate(t.seamMaking, { side: String(making.side), n: String(making.edges) })}</p>}
      {seam && (
        <div className="space-y-1.5">
          <p className="font-semibold">{fillTemplate(selected ? t.seamPicked : t.seamLast, { n: String(index + 1) })}</p>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" aria-pressed={Boolean(seam.flip)} onClick={() => onFlip(seam.id)} className={button}>
              <FlipHorizontal2 className="size-3.5" aria-hidden /> {t.flipSeam}
            </button>
            <button type="button" onClick={() => onUnpick(seam.id)} className={button}>
              <Undo2 className="size-3.5" aria-hidden /> {t.unpickSeam}
            </button>
          </div>
          <SeamTypeFields seam={seam} onChange={(change) => onType(seam.id, change)} />
        </div>
      )}
    </div>
  );
}
