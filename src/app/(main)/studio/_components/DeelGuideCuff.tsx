import type { Dictionary } from "@/types/i18n";
import DeelCuffFigure from "./DeelCuffFigure";
import DeelGuideSteps from "./DeelGuideSteps";

type DeelGuideCuffProps = { text: Dictionary["deelGuide"]["cuff"] };

/** Drawing a cuff on paper, step by step, beside a sketch of the shape. */
export default function DeelGuideCuff({ text }: DeelGuideCuffProps) {
  return (
    <div className="space-y-5">
      <p className="text-[15px] leading-relaxed text-ink">{text.intro}</p>
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_220px] sm:items-start">
        <DeelGuideSteps steps={text.steps} />
        <figure className="rounded-xl border border-line bg-surface-2 p-3">
          <DeelCuffFigure labels={text.figure} />
        </figure>
      </div>
      <p className="text-[13.5px] leading-relaxed text-ink-2">{text.types}</p>
      <p className="border-l-2 border-accent pl-3 text-[12.5px] leading-relaxed text-ink-2">{text.note}</p>
    </div>
  );
}
