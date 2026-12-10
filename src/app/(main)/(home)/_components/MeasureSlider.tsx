type MeasureSliderProps = {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (value: number) => void;
};

/** One measurement on the dark lab band: label, value in cm and a range input. */
export default function MeasureSlider({ id, label, value, min, max, unit, onChange }: MeasureSliderProps) {
  return (
    <div className="border-b border-line py-3.5">
      <label htmlFor={id} className="flex items-baseline justify-between gap-4 text-[13.5px] text-ink">
        {label}
        <span className="font-tech text-[13px] text-gold-ink tabular-nums">
          {value} {unit}
        </span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-2.5 w-full accent-[var(--gold)]"
      />
    </div>
  );
}
