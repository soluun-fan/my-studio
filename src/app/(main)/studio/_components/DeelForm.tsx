import type { Dictionary } from "@/types/i18n";
import type { DeelInput, DeelMeasurementsCm, DeelOptions } from "@/types/deel";
import DeelNumberField from "./DeelNumberField";

type DeelFormProps = {
  text: Dictionary["deel"];
  entry: DeelInput;
  isEntryValid: boolean;
  setMeasurement: (key: keyof DeelMeasurementsCm, value: number) => void;
  setOption: <K extends keyof DeelOptions>(key: K, value: DeelOptions[K]) => void;
};

const MEASUREMENTS: (keyof DeelMeasurementsCm)[] = ["length", "sleeve", "bust", "hip", "neck", "wrist"];
const LENGTH_OPTIONS = ["bodyEase", "sleeveEase", "hemFlare", "napeToWaist", "waistToHip"] as const;

/** Measurements and the maker's choices for the deel. */
export default function DeelForm({ text, entry, isEntryValid, setMeasurement, setOption }: DeelFormProps) {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-[12px] font-semibold tracking-wide text-ink-2 uppercase">{text.measurementsTitle}</h2>
        <div className="mt-3 space-y-4">
          {MEASUREMENTS.map((key) => (
            <DeelNumberField key={key} {...text.fields[key]} unit={text.unit} value={entry.measurements[key]} onChange={(value) => setMeasurement(key, value)} />
          ))}
        </div>
      </section>
      <section>
        <h2 className="text-[12px] font-semibold tracking-wide text-ink-2 uppercase">{text.optionsTitle}</h2>
        <label className="mt-3 flex items-start gap-2.5">
          <input
            type="checkbox"
            checked={entry.options.fittedWaist}
            onChange={(event) => setOption("fittedWaist", event.target.checked)}
            className="mt-0.5 size-4 accent-[var(--accent)]"
          />
          <span>
            <span className="block text-[13px] font-medium text-ink">{text.options.fittedWaist.label}</span>
            <span className="block text-[11.5px] leading-snug text-ink-2">{text.options.fittedWaist.hint}</span>
          </span>
        </label>
        <div className="mt-4 space-y-4">
          {LENGTH_OPTIONS.map((key) => (
            <DeelNumberField key={key} {...text.options[key]} unit={text.unit} value={entry.options[key]} onChange={(value) => setOption(key, value)} />
          ))}
        </div>
      </section>
      {!isEntryValid && <p className="rounded-lg border border-warn/40 bg-warn/10 px-3 py-2 text-[12.5px] text-ink">{text.invalid}</p>}
    </div>
  );
}
