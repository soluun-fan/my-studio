import { useId } from "react";

type PieceShrinkageSliderProps = { label: string; value?: number; onChange: (value: number) => void };

/** %, as `pieceContactsSchema` allows; 100 is the piece at its cut size. */
const LEAST = 80, MOST = 120, FULL = 100;

/** One of a piece's Shrinkage Weft / Warp (CLO, plan D6): the size its cloth takes across or along the grain. */
export default function PieceShrinkageSlider({ label, value = FULL, onChange }: PieceShrinkageSliderProps) {
  const id = useId();
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-[12px]">
        <label htmlFor={id} className="text-ink-2">{label}</label>
        <output htmlFor={id} className={`tabular-nums ${value !== FULL ? "font-semibold text-accent-strong" : "text-ink"}`}>{value}</output>
      </div>
      <input id={id} type="range" min={LEAST} max={MOST} step={1} value={value} aria-valuetext={`${value} %`}
        onChange={(event) => onChange(Number(event.target.value))} className="w-full accent-[var(--accent)]" />
    </div>
  );
}
