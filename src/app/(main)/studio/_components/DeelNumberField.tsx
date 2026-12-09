type DeelNumberFieldProps = {
  label: string;
  hint: string;
  unit: string;
  value: number;
  step?: number;
  onChange: (value: number) => void;
};

/** One measurement entry in cm, with its how-to-measure hint. */
export default function DeelNumberField({ label, hint, unit, value, step = 0.5, onChange }: DeelNumberFieldProps) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2 text-[13px] font-medium text-ink">
        {label}
        <span className="text-[11.5px] font-normal text-ink-2">{unit}</span>
      </span>
      <input
        type="number"
        inputMode="decimal"
        step={step}
        value={Number.isNaN(value) ? "" : value}
        onChange={(event) => onChange(event.target.valueAsNumber)}
        className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-[14px] text-ink tabular-nums outline-none focus:border-accent"
      />
      <span className="mt-1 block text-[11.5px] leading-snug text-ink-2">{hint}</span>
    </label>
  );
}
