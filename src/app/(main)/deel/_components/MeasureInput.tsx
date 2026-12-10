import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { Dictionary } from "@/types/i18n";
import type { DeelFieldError } from "../_features/readDeelForm";

type MeasureInputProps = {
  id: string;
  label: string;
  hint: string;
  value: string;
  min: number;
  max: number;
  error?: DeelFieldError;
  placeholder?: string;
  text: Dictionary["deelGenerator"]["measure"];
  onChange: (value: string) => void;
};

/** One measurement in cm with its how-to-measure hint, allowed range and error. */
export default function MeasureInput({ id, label, hint, value, min, max, error, placeholder, text, onChange }: MeasureInputProps) {
  const range = { min, max };
  const message = error === "notNumber" ? text.notNumber : error === "outOfRange" ? fillTemplate(text.outOfRange, range) : null;

  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-[14px] font-medium text-ink">
        {label}
        <span className="font-tech text-[11px] font-normal text-ink-3">{fillTemplate(text.range, range)}</span>
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-hint`}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full rounded-xl border border-line-strong bg-[#fbf8f2] px-3 pr-11 text-[16px] text-ink tabular-nums outline-none transition placeholder:text-ink-3 focus:border-ink aria-[invalid=true]:border-accent"
        />
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[13px] text-ink-3">{text.unit}</span>
      </div>
      <p id={`${id}-hint`} className={`mt-1 text-[12.5px] leading-snug ${message ? "text-accent" : "text-ink-3"}`}>
        {message ?? hint}
      </p>
    </div>
  );
}
