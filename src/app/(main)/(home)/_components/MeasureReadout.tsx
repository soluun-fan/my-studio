import type { DeelDraft } from "@/types/deel";
import type { Dictionary } from "@/types/i18n";

type MeasureReadoutProps = {
  draft: DeelDraft;
  text: Dictionary["homeStory"]["measure"];
  checkText: Dictionary["deel"]["checks"];
};

const cm = (mm: number) => (mm / 10).toFixed(1);

/** The numbers the engine drafted for the current measurements, and the draft's own checks. */
export default function MeasureReadout({ draft, text, checkText }: MeasureReadoutProps) {
  const { points } = draft;
  const rows = [
    { label: text.results.width, value: points.A1.x },
    { label: text.results.underarm, value: points.C.y },
    { label: text.results.cuff, value: points.D.y },
    { label: text.results.neckDepth, value: points.Z.y },
    { label: text.results.length, value: points.B.y },
  ];
  const failed = draft.checks.filter((check) => !check.passed);

  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <div>
        <p className="font-tech text-[11px] tracking-[0.12em] text-ink-3 uppercase">{text.resultsTitle}</p>
        <dl className="mt-3 space-y-1.5 font-tech text-[12.5px]">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-4">
              <dt className="text-ink-2">{row.label}</dt>
              <dd className="text-gold-ink tabular-nums">
                {cm(row.value)} {text.unit}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div aria-live="polite">
        <p className="font-tech text-[11px] tracking-[0.12em] text-ink-3 uppercase">{text.checksTitle}</p>
        {failed.length === 0 ? (
          <p className="mt-3 flex items-baseline gap-2 text-[13.5px] text-ink">
            <span aria-hidden className="text-[#7fbf8a]">●</span>
            {text.allGood}
          </p>
        ) : (
          <ul className="mt-3 space-y-2 text-[13.5px] leading-snug text-ink">
            {failed.map((check) => (
              <li key={check.id} className="flex gap-2">
                <span aria-hidden className={check.severity === "error" ? "text-accent" : "text-gold-ink"}>●</span>
                {checkText[check.id]}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-3">{text.note}</p>
      </div>
    </div>
  );
}
