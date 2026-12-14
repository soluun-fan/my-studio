import { Check, Circle, LoaderCircle, X } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { TryOnPhase } from "../_features/usePhotoTryOn";

type TryOnStepsProps = { phase: TryOnPhase; hasFailed: boolean };

const STEPS = ["read", "dress", "check", "pattern"] as const;
/** The step each phase is on; "done" is past the last one. */
const ACTIVE: Record<TryOnPhase, number> = { idle: -1, reading: 0, dressing: 1, checking: 2, done: 4 };

/** The try-on's four steps in order, each done, running, failed or still to come: the pattern is always the last. */
export default function TryOnSteps({ phase, hasFailed }: TryOnStepsProps) {
  const t = useDictionary().tryOn;
  const active = ACTIVE[phase];

  return (
    <ol className="space-y-1.5">
      {STEPS.map((step, index) => {
        const isDone = index < active;
        const isActive = index === active;
        const Icon = isDone ? Check : isActive ? (hasFailed ? X : LoaderCircle) : Circle;
        const tone = isDone ? "text-ok" : isActive ? (hasFailed ? "text-bad" : "text-ink") : "text-ink-3";
        return (
          <li key={step} aria-current={isActive ? "step" : undefined} className={`flex items-center gap-2 text-[12.5px] ${tone}`}>
            <Icon className={`size-3.5 shrink-0 ${isActive && !hasFailed ? "animate-spin" : ""}`} aria-hidden />
            {t.steps[step]}
          </li>
        );
      })}
    </ol>
  );
}
