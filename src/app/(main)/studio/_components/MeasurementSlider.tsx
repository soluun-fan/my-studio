import { Minus, Plus } from "lucide-react";

type MeasurementSliderProps = {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  decreaseLabel: string;
  increaseLabel: string;
  unit: string;
  onChange: (value: number) => void;
};

const stepButton =
  "flex size-8 items-center justify-center rounded-full border border-line-strong text-ink-2 transition hover:border-ink-3 hover:text-ink disabled:opacity-30";

export default function MeasurementSlider(props: MeasurementSliderProps) {
  const { id, label, value, min, max, onChange } = props;
  const setClamped = (next: number) => onChange(Math.min(max, Math.max(min, next)));

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-semibold text-ink">
          {label}
        </label>
        <div className="flex items-center gap-2">
          <button type="button" className={stepButton} onClick={() => setClamped(value - 1)} disabled={value <= min} aria-label={`${props.decreaseLabel}: ${label}`}>
            <Minus className="size-3.5" />
          </button>
          <span className="w-[4.5rem] text-center text-[13px] font-semibold tabular-nums text-ink">{value} {props.unit}</span>
          <button type="button" className={stepButton} onClick={() => setClamped(value + 1)} disabled={value >= max} aria-label={`${props.increaseLabel}: ${label}`}>
            <Plus className="size-3.5" />
          </button>
        </div>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={0.5}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer accent-accent"
      />
      <div className="mt-1 flex justify-between text-[12px] text-ink-3 tabular-nums">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}
