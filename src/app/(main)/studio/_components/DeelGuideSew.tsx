import type { Dictionary } from "@/types/i18n";
import DeelGuideSteps from "./DeelGuideSteps";

type DeelGuideSewProps = { text: Dictionary["deelGuide"]["sew"] };

/** How much cloth, what to do before cutting, and the order the deel is sewn in. */
export default function DeelGuideSew({ text }: DeelGuideSewProps) {
  return (
    <div className="space-y-5">
      <p className="text-[15px] leading-relaxed text-ink">{text.intro}</p>
      <section>
        <h3 className="mb-2 text-[14px] font-semibold text-ink">{text.fabricTitle}</h3>
        <dl className="grid gap-2 sm:grid-cols-2">
          {text.fabric.map((row) => (
            <div key={row.width} className="rounded-xl border border-line bg-surface-2 p-3">
              <dt className="text-[12px] font-medium text-ink-3">{row.width}</dt>
              <dd className="mt-0.5 text-[14.5px] font-semibold text-ink">{row.amount}</dd>
            </div>
          ))}
        </dl>
      </section>
      <DeelGuideSteps title={text.beforeTitle} steps={text.before} />
      <DeelGuideSteps title={text.stepsTitle} steps={text.steps} />
      <ul className="space-y-1 border-l-2 border-accent pl-3">
        {text.tips.map((tip) => (
          <li key={tip} className="text-[13px] leading-relaxed text-ink-2">
            {tip}
          </li>
        ))}
      </ul>
    </div>
  );
}
