import { Minus, Plus } from "lucide-react";
import { useMeasurementDraft } from "../_features/useMeasurementDraft";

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
  const draft = useMeasurementDraft({ value, min, max, onChange });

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
          <span className="flex w-[4.5rem] items-center justify-center gap-1 rounded-md border border-transparent px-1 focus-within:border-accent hover:border-line-strong">
            <input
              type="text"
              inputMode="decimal"
              aria-label={`${label} (${props.unit}, ${min}–${max})`}
              value={draft.text}
              onFocus={(event) => event.target.select()}
              onChange={(event) => draft.edit(event.target.value)}
              onBlur={draft.commit}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur();
                if (event.key === "Escape") { draft.cancel(); event.currentTarget.blur(); }
              }}
              className="w-10 bg-transparent text-right text-[13px] font-semibold tabular-nums text-ink outline-none"
            />
            <span className="text-[13px] font-semibold text-ink">{props.unit}</span>
          </span>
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
