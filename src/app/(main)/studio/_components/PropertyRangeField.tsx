import { useId } from "react";

type PropertyRangeFieldProps = {
  label: string; /** Help on hover over the label. */ hint?: string; value: number; min: number; max: number; step: number;
  /** Shown beside the value for screen readers, e.g. "Pa". */
  unit?: string;
  /** The value counts as set (and is highlighted) when the user has changed it. */
  isEdited: boolean;
  onChange: (value: number) => void;
};

/** One numeric property on an even slider: its name, its value (highlighted once edited) and the slider over its range. */
export default function PropertyRangeField({ label, hint, value, min, max, step, unit, isEdited, onChange }: PropertyRangeFieldProps) {
  const id = useId();
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-[13px]">
        <label htmlFor={id} title={hint} className={`font-semibold text-ink ${hint ? "cursor-help underline decoration-dotted decoration-ink-3 underline-offset-2" : ""}`}>{label}</label>
        <output htmlFor={id} className={`tabular-nums ${isEdited ? "font-semibold text-accent-strong" : "text-ink-2"}`}>{value}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={unit ? `${value} ${unit}` : String(value)}
        onChange={(event) => onChange(Number(event.target.value))} className="h-2 w-full cursor-pointer accent-accent" />
    </div>
  );
}
