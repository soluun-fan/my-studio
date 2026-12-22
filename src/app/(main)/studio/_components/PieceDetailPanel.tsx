import { allowanceLabelOf } from "@/lib/pattern/allowanceLabelOf";
import { cutLabelOf } from "@/lib/pattern/cutLabelOf";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import { X } from "lucide-react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { PieceDetails } from "../_features/pieceDetails";
import { lengthValue } from "../_features/lengthValue";
import { useStudioSettings } from "../_features/useStudioSettings";

type PieceDetailPanelProps = {
  details: PieceDetails; onClose: () => void;
  /** In the Property Editor under the selection (which already gives cut, size and fabric), instead of a card over the windows. */
  isDocked?: boolean;
};

/** Card for the piece selected in 2D or 3D: how to cut it, its size, fabric used, measurements and matching seams. */
export default function PieceDetailPanel({ details, onClose, isDocked = false }: PieceDetailPanelProps) {
  const dictionary = useDictionary();
  const t = dictionary.studio.detail;
  const labels = dictionary.pattern;
  const { piece, seams } = details;
  const { units } = useStudioSettings(), unit = labels.units[units], length = (cm: number) => lengthValue(cm, units);
  const rows = [
    { label: t.cut, value: cutLabelOf(piece, labels.cut) },
    { label: t.size, value: fillTemplate(t.sizeValue, { width: length(details.widthCm), height: length(details.heightCm), unit }) },
    { label: t.fabric, value: fillTemplate(t.fabricValue, { area: details.fabricM2.toFixed(2) }) },
  ];
  const seamText =
    seams.kind === "none"
      ? null
      : seams.kind === "neckline"
        ? fillTemplate(t.neckline, { length: length(seams.length), unit })
        : fillTemplate(dictionary.studio.canvas.fitNote, { armhole: length(seams.armhole), cap: length(seams.cap), unit });

  return (
    <aside
      aria-label={t.title}
      className={isDocked ? "border-b border-line text-[12.5px] text-ink" : "absolute top-14 left-16 z-20 w-64 max-w-[calc(100%-5rem)] rounded-md border border-line bg-surface/95 text-[12.5px] text-ink shadow-lg backdrop-blur"}
    >
      {!isDocked && <header className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
        <div className="min-w-0">
          <p className="text-[11px] text-ink-3">{t.title}</p>
          <h2 className="truncate text-[13px] font-semibold tracking-wide">{pieceLabel(piece, labels.pieces)}</h2>
        </div>
        <button type="button" onClick={onClose} aria-label={t.close} title={t.close} className="flex size-7 items-center justify-center rounded text-ink-2 hover:bg-surface-2 hover:text-ink">
          <X className="size-4" aria-hidden />
        </button>
      </header>}
      {!isDocked && <dl className="space-y-1.5 px-3 py-2.5">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-3">
            <dt className="text-ink-3">{row.label}</dt>
            <dd className="text-right font-medium">{row.value}</dd>
          </div>
        ))}
      </dl>}
      <p className={`${isDocked ? "" : "border-t"}} border-line px-3 py-2 text-[11.5px] text-ink-2`}>{allowanceLabelOf(piece, labels)}</p>
      <section className="border-t border-line px-3 py-2.5">
        <h3 className="mb-1.5 text-[11px] font-semibold text-ink-3 uppercase">{t.measurements}</h3>
        <ul className="space-y-1">
          {details.dimensions.map((dimension) => (
            <li key={dimension.kind}>{fillTemplate(labels.dims[dimension.kind], { value: length(dimension.value), unit })}</li>
          ))}
        </ul>
        {seamText && (
          <>
            <h3 className="mt-2.5 mb-1 text-[11px] font-semibold text-ink-3 uppercase">{t.seams}</h3>
            <p className="text-ink-2">{seamText}</p>
          </>
        )}
      </section>
    </aside>
  );
}
