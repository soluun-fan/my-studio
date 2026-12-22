import { useContext } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { pieceAnchors } from "@/lib/prints/pieceAnchors";
import { PRINT_REPEATS } from "@/lib/prints/printRepeats";
import type { KheeId, MotifPlace } from "@/types/prints";
import { ClothLookContext } from "../_features/ClothLookContext";
import { usePrintPlan } from "../_features/usePrintPlan";
import PrintLayoutField from "./PrintLayoutField";

const KHEE: KheeId[] = ["olzii", "khas", "alkhan", "oroolt", "tumenNaslan", "roundel"];
const select = "w-full rounded-md border border-line-strong bg-surface-2 px-2 py-1.5 text-[13px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent";

/** How the print is laid on the pattern (D-72): matched at the seams, one way, a border of хээ along the hem, one placed motif. */
export default function PrintLayoutSection() {
  const t = useDictionary().prints;
  const look = useContext(ClothLookContext);
  const plan = usePrintPlan(look?.setSpec ?? (() => undefined));
  if (!look) return null;
  const { spec, pattern } = look, print = look.dye.print, prints = spec.prints, repeat = PRINT_REPEATS[print];
  const isOneWay = print !== "plain" && (prints?.isOneWay ?? repeat.isOneWay);
  const isFoldedOverShoulder = pattern.pieces.some((piece) => pieceAnchors(piece).foldY !== undefined);
  const kheeOptions = <><option value="">{t.none}</option>{KHEE.map((khee) => <option key={khee} value={khee}>{t.khee[khee]}</option>)}</>;
  return (
    <div className="space-y-3 text-[12px] text-ink-2" data-print-layout="true">
      <p className="text-[11px] font-semibold text-ink-3">{t.layout}</p>
      <label className="flex items-center gap-2">
        <input type="checkbox" disabled={repeat.u === 0 && repeat.v === 0} checked={!prints?.isUnmatched} onChange={(event) => plan.change({ isUnmatched: event.target.checked ? undefined : true })} className="accent-[var(--accent)]" />
        {t.matchSeams}
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" disabled={print === "plain"} checked={isOneWay} onChange={(event) => plan.change({ isOneWay: event.target.checked === repeat.isOneWay ? undefined : event.target.checked })} className="accent-[var(--accent)]" />
        {t.oneWay}
      </label>
      {isOneWay && isFoldedOverShoulder && <p role="note" className="text-warn">{t.oneWayFold}</p>}
      <PrintLayoutField label={t.border}>
        <select className={select} aria-label={t.border} value={prints?.border?.khee ?? ""} onChange={(event) => plan.change({ border: event.target.value ? { depthCm: 8, ...prints?.border, khee: event.target.value as KheeId } : undefined })}>{kheeOptions}</select>
      </PrintLayoutField>
      {prints?.border && (
        <PrintLayoutField label={`${t.borderDepth}: ${prints.border.depthCm}`}>
          <input type="range" min={3} max={20} step={1} value={prints.border.depthCm} aria-label={t.borderDepth} onChange={(event) => plan.change({ border: { ...prints.border!, depthCm: Number(event.target.value) } })} className="w-full accent-[var(--accent)]" />
        </PrintLayoutField>
      )}
      <PrintLayoutField label={t.motif}>
        <div className="flex gap-2">
          <select className={select} aria-label={t.motif} value={prints?.motif?.khee ?? ""} onChange={(event) => plan.change({ motif: event.target.value ? { at: "centreBack", widthCm: 14, ...prints?.motif, khee: event.target.value as KheeId } : undefined })}>{kheeOptions}</select>
          {prints?.motif && (
            <select className={select} aria-label={t.motif} value={prints.motif.at} onChange={(event) => plan.change({ motif: { ...prints.motif!, at: event.target.value as MotifPlace } })}>
              {(["centreBack", "centreFront"] as const).map((at) => <option key={at} value={at}>{t.motifAt[at]}</option>)}
            </select>
          )}
        </div>
      </PrintLayoutField>
      {prints?.motif && (
        <PrintLayoutField label={`${t.motifWidth}: ${prints.motif.widthCm}`}>
          <input type="range" min={4} max={30} step={1} value={prints.motif.widthCm} aria-label={t.motifWidth} onChange={(event) => plan.change({ motif: { ...prints.motif!, widthCm: Number(event.target.value) } })} className="w-full accent-[var(--accent)]" />
        </PrintLayoutField>
      )}
    </div>
  );
}
