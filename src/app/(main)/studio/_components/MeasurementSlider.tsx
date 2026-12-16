import { Minus, Plus } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useMeasurementDraft } from "../_features/useMeasurementDraft";
import { useStudioSettings } from "../_features/useStudioSettings";

type MeasurementSliderProps = {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  decreaseLabel: string;
  increaseLabel: string;
  /** The cm label; with Settings ▸ Units in inches the slider shows, steps and takes inches and still hands back cm. */
  unit: string;
  onChange: (value: number) => void;
};

const stepButton =
  "flex size-8 items-center justify-center rounded-full border border-line-strong text-ink-2 transition hover:border-ink-3 hover:text-ink disabled:opacity-30";

const CM_PER_INCH = 2.54;

export default function MeasurementSlider(props: MeasurementSliderProps) {
  const { units } = useStudioSettings(), inches = useDictionary().pattern.units.in;
  const scale = units === "in" ? CM_PER_INCH : 1, step = units === "in" ? 0.5 : 1, unit = units === "in" ? inches : props.unit;
  const shown = (cm: number) => +(cm / scale).toFixed(units === "in" ? 2 : 1);
  const { id, label } = props, value = shown(props.value), min = shown(props.min), max = shown(props.max);
  const onChange = (next: number) => props.onChange(next * scale);
  const setClamped = (next: number) => onChange(Math.min(max, Math.max(min, next)));
  const draft = useMeasurementDraft({ value, min, max, onChange });

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-semibold text-ink">
          {label}
        </label>
        <div className="flex items-center gap-2">
          <button type="button" className={stepButton} onClick={() => setClamped(value - step)} disabled={value <= min} aria-label={`${props.decreaseLabel}: ${label}`}>
            <Minus className="size-3.5" />
          </button>
          <span className="flex w-[4.5rem] items-center justify-center gap-1 rounded-md border border-transparent px-1 focus-within:border-accent hover:border-line-strong">
            <input
              type="text"
              inputMode="decimal"
              aria-label={`${label} (${unit}, ${min}–${max})`}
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
            <span className="text-[13px] font-semibold text-ink">{unit}</span>
          </span>
          <button type="button" className={stepButton} onClick={() => setClamped(value + step)} disabled={value >= max} aria-label={`${props.increaseLabel}: ${label}`}>
            <Plus className="size-3.5" />
          </button>
        </div>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={units === "in" ? 0.25 : 0.5}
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
