import { useDictionary } from "@/lib/i18n/useDictionary";
import type { YardageEstimate } from "@/types/pattern";

export default function YardageCard({ yardage, note }: { yardage: YardageEstimate; note: string }) {
  const units = useDictionary().sewing.units;
  return (
    <div className="rounded-lg bg-surface-2 p-4">
      <div className="flex items-baseline gap-1.5">
        <span className="text-[34px] leading-none font-semibold tabular-nums text-ink">{yardage.meters.toFixed(1)}</span>
        <span className="text-[13px] text-ink-2">{units.metres}</span>
        <span className="ml-auto rounded-full border border-line-strong px-3 py-1 text-[12.5px] font-semibold tabular-nums text-ink">
          {yardage.yards.toFixed(2)} {units.yards}
        </span>
      </div>
      <p className="mt-3 text-[12.5px] leading-relaxed text-ink-2">{note}</p>
    </div>
  );
}
