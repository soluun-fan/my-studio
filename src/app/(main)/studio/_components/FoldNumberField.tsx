/** Whole units, held to 0–`most`. */
const held = (value: number, most: number) => Math.min(most, Math.max(0, Math.round(value)));

/** One number of a fold (D4) with its slider, in whole units from 0 to `most`. UI only. */
export default function FoldNumberField({ label, value, most, unit, onChange }: { label: string; value: number; most: number; unit: string; onChange: (value: number) => void }) {
  return (
    <label className="block space-y-0.5">
      <span className="flex items-center justify-between gap-2">
        <span className="text-ink-2">{label}</span>
        <span className="flex items-center gap-1">
          <input type="number" min={0} max={most} step={1} value={value} onChange={(event) => event.target.value !== "" && onChange(held(Number(event.target.value), most))}
            className="w-14 rounded border border-line bg-surface-2 px-1 py-0.5 text-right tabular-nums" />
          {unit && <span className="text-ink-3">{unit}</span>}
        </span>
      </span>
      <input type="range" min={0} max={most} step={1} value={value} aria-label={label} onChange={(event) => onChange(held(Number(event.target.value), most))} className="w-full accent-(--accent)" />
    </label>
  );
}
