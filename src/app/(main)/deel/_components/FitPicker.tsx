import type { DeelFit } from "@/types/deelPattern";
import type { Dictionary } from "@/types/i18n";

type FitPickerProps = { text: Dictionary["deelGenerator"]["measure"]; fit: DeelFit; suggested: DeelFit | null; onPick: (fit: DeelFit) => void };

const FITS: DeelFit[] = ["slim", "regular", "loose"];

/** Slim / regular / loose, each saying what it changes in the draft; the photo's suggestion is marked. */
export default function FitPicker({ text, fit, suggested, onPick }: FitPickerProps) {
  return (
    <fieldset>
      <legend className="text-[14px] font-medium text-ink">{text.fitTitle}</legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        {FITS.map((option) => (
          <label
            key={option}
            data-checked={fit === option}
            className="cursor-pointer rounded-xl border border-line-strong bg-[#fbf8f2] p-3 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold data-[checked=true]:border-ink data-[checked=true]:bg-[#f3ecdd]"
          >
            <input type="radio" name="fit" value={option} checked={fit === option} onChange={() => onPick(option)} className="sr-only" />
            <span className="flex items-center justify-between gap-2 text-[14.5px] font-medium text-ink">
              {text.fits[option].label}
              <span aria-hidden data-checked={fit === option} className="size-3.5 rounded-full border border-ink-3 data-[checked=true]:border-[4px] data-[checked=true]:border-ink" />
            </span>
            <span className="mt-1 block text-[12.5px] leading-snug text-ink-2">{text.fits[option].hint}</span>
            {suggested === option && <span className="mt-1.5 block font-tech text-[10.5px] tracking-[0.08em] text-gold-ink uppercase">{text.suggested}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
