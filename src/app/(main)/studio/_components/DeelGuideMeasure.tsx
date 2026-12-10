import { Lightbulb } from "lucide-react";
import type { Dictionary } from "@/types/i18n";
import DeelMeasureFigure, { type MeasurePart } from "./DeelMeasureFigure";

type DeelGuideMeasureProps = { text: Dictionary["deelGuide"]["measure"] };

/** How to take each deel measurement: a picture of where the tape goes, what to do, and what the number is for. */
export default function DeelGuideMeasure({ text }: DeelGuideMeasureProps) {
  return (
    <div className="space-y-5">
      <p className="text-[15px] leading-relaxed text-ink">{text.intro}</p>
      <ul className="space-y-1.5 rounded-xl border border-accent/50 bg-accent/10 p-3">
        {text.tips.map((tip) => (
          <li key={tip} className="flex gap-2 text-[13.5px] leading-snug text-ink">
            <Lightbulb aria-hidden className="mt-0.5 size-4 shrink-0 text-accent-strong" strokeWidth={1.8} />
            {tip}
          </li>
        ))}
      </ul>
      <ol className="grid gap-3 sm:grid-cols-2">
        {text.steps.map((step, index) => (
          <li key={step.key} className="flex gap-3 rounded-xl border border-line bg-surface-2 p-3">
            <div className="h-28 w-[4.5rem] shrink-0 rounded-lg bg-surface">
              <DeelMeasureFigure part={step.key as MeasurePart} />
            </div>
            <div>
              <h3 className="text-[14.5px] font-semibold text-ink">
                <span className="mr-1.5 text-accent-strong">{index + 1}.</span>
                {step.title}
              </h3>
              <p className="mt-1 text-[13.5px] leading-relaxed text-ink">{step.how}</p>
              <p className="mt-1.5 text-[12px] leading-snug text-ink-3">{step.why}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
