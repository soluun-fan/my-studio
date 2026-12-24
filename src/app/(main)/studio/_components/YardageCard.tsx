import { useFabricLength } from "../_features/useFabricLength";

/** The fabric to buy, the largest thing on the panel: the length, then the width it is counted for. */
export default function YardageCard({ lengthCm, note }: { lengthCm: number; note: string }) {
  const { value, unitName } = useFabricLength(lengthCm);
  return (
    <div>
      <p className="flex items-baseline gap-2 text-accent-strong">
        <span className="text-[72px] leading-none font-bold tracking-tight tabular-nums">{value}</span>
        <span className="text-[26px] font-semibold text-ink">{unitName}</span>
      </p>
      <p className="mt-1.5 text-[14px] text-ink-2">{note}</p>
    </div>
  );
}
