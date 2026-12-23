import { Check } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { STUDIO_STEPS } from "../_features/studioSteps";
import type { StudioGuide } from "../_features/useStudioStep";

/** The guided studio's top bar: the four steps in order, the current one lit, the ones behind it ticked. Each can be opened. */
export default function StepBar({ guide }: { guide: StudioGuide }) {
  const t = useDictionary().steps;
  return (
    <nav aria-label={t.label}>
      <ol className="flex items-center gap-0.5 sm:gap-1">
        {STUDIO_STEPS.map((step, k) => {
          const isCurrent = k === guide.index, isDone = k < guide.index;
          return (
            <li key={step} className="flex items-center gap-0.5 sm:gap-1">
              {k > 0 && <span aria-hidden className={`h-px w-2 sm:w-5 ${isDone || isCurrent ? "bg-accent" : "bg-line-strong"}`} />}
              <button type="button" onClick={() => guide.goTo(step)} aria-current={isCurrent ? "step" : undefined} title={t.names[step]}
                className={`flex h-8 items-center gap-1.5 rounded-full pr-2.5 pl-1 text-[13px] font-semibold transition sm:pr-3 ${isCurrent ? "bg-accent text-accent-ink" : "text-ink-2 hover:bg-surface-2 hover:text-ink"}`}>
                <span className={`flex size-6 items-center justify-center rounded-full text-[12px] ${isCurrent ? "bg-accent-ink/15" : isDone ? "bg-accent/25 text-ink" : "border border-line-strong"}`}>
                  {isDone ? <Check className="size-3.5" aria-hidden /> : k + 1}
                </span>
                <span className={isCurrent ? "" : "max-xl:sr-only"}>{t.names[step]}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
