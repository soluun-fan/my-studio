import type { WizardField } from "@/types/pattern";

type MeasureFieldProps = {
  field: WizardField;
  number: number;
  label: string;
  value: string;
  unit: string;
  isActive: boolean;
  error: string | null;
  autoFocus: boolean;
  onChange: (text: string) => void;
  onFocus: () => void;
};

/** One numbered measurement box, matching the numbered line on the figure. */
export default function MeasureField({ field, number, label, value, unit, isActive, error, autoFocus, onChange, onFocus }: MeasureFieldProps) {
  const inputId = `wizard-${field.id}`;
  const border = error ? "border-bad" : isActive ? "border-accent" : "border-line-strong";
  return (
    <div>
      <label htmlFor={inputId} className={`flex items-center gap-3 rounded-lg border bg-surface px-3 py-2.5 transition ${border}`}>
        <span className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-surface ${isActive ? "bg-accent" : "bg-ink-3"}`}>
          {number}
        </span>
        <span className="min-w-0 flex-1 text-[14px] font-medium text-ink">{label}</span>
        <input
          id={inputId}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          autoFocus={autoFocus}
          value={value}
          aria-invalid={error !== null}
          onChange={(event) => onChange(event.target.value)}
          onFocus={(event) => {
            event.target.select();
            onFocus();
          }}
          className="w-14 bg-transparent text-right text-[17px] font-semibold tabular-nums text-ink outline-none focus-visible:outline-none!"
        />
        <span className="text-[13px] text-ink-3">{unit}</span>
      </label>
      {error && <p role="alert" className="mt-1 text-right text-[12px] text-bad">{error}</p>}
    </div>
  );
}
