type TopstitchNumberFieldProps = {
  label: string; value: number; range: { min: number; max: number; step: number }; isDisabled?: boolean;
  onChange: (value: number) => void;
};

/** One number of a topstitch's style (G3), kept within its limits; a value typed outside them is pulled back in. */
export default function TopstitchNumberField({ label, value, range, isDisabled, onChange }: TopstitchNumberFieldProps) {
  return (
    <label className={`flex items-center justify-between gap-2 ${isDisabled ? "opacity-50" : ""}`}>
      <span>{label}</span>
      <input type="number" value={value} min={range.min} max={range.max} step={range.step} disabled={isDisabled}
        onChange={(event) => {
          const typed = Number(event.target.value);
          if (event.target.value === "" || !Number.isFinite(typed)) return;
          onChange(Math.min(range.max, Math.max(range.min, typed)));
        }}
        className="w-16 rounded-md border border-line bg-surface-2 px-1.5 py-0.5 text-right tabular-nums" />
    </label>
  );
}
