import { useDictionary } from "@/lib/i18n/useDictionary";
import type { FitMap } from "@/types/garment3d";
import { fitMapBandLabels } from "../_features/fitMapBandLabels";

/** The banded key of one fit map: the colour ramp in five bands, each edge with its value, and the unit. */
export default function FitMapKey({ map }: { map: FitMap }) {
  const t = useDictionary().studio3d.fitMap;
  const edges = fitMapBandLabels(map);
  return (
    <div>
      <p className="mb-1 flex justify-between font-medium text-ink"><span>{t.keyTitle}</span><span>{t.units[map]}</span></p>
      <div className="tightness-ramp flex h-2.5 overflow-hidden rounded-sm border border-line" aria-hidden>
        {edges.slice(1).map((edge) => <span key={edge} className="flex-1 border-r border-surface/70 last:border-r-0" />)}
      </div>
      <p className="mt-1 flex justify-between text-[10.5px] font-medium text-ink tabular-nums" aria-label={`${t.keyTitle}: ${edges.join(", ")} ${t.units[map]}`}>
        {edges.map((edge) => <span key={edge}>{edge}</span>)}
      </p>
    </div>
  );
}
