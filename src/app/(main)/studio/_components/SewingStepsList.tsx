import type { SewingStep } from "@/types/pattern";
import { useSewingStage } from "../_features/useSewingStage";

/**
 * The sewing steps as a short list of titles; a step opens to its instructions when clicked, one at a time (the first starts
 * open), so the panel reads as an outline rather than a page of text. While «Амьдаар оёх» sews a garment step by step, the step
 * being sewn is lit up and open (`useSewingStage`).
 */
export default function SewingStepsList({ steps }: { steps: SewingStep[] }) {
  const sewing = useSewingStage();
  return (
    <ol className="space-y-1">
      {steps.map((step, index) => (
        <li key={`${index}-${step.title}`}>
          <details key={sewing === null ? "rest" : `sewing-${sewing}`} name="sewing-steps" open={sewing === null ? index === 0 : index === sewing} aria-current={index === sewing ? "step" : undefined}
            className={`group rounded-md open:bg-surface-2 ${index === sewing ? "ring-2 ring-accent" : ""}`}>
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-md px-1.5 py-1.5 select-none hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-3 text-[12px] font-semibold text-ink-2 group-open:bg-accent group-open:text-accent-ink">
                {index + 1}
              </span>
              <span className="text-[13px] font-semibold text-ink">{step.title}</span>
            </summary>
            <p className="px-1.5 pb-2.5 pl-[2.625rem] text-[12.5px] leading-relaxed text-ink-2">{step.detail}</p>
          </details>
        </li>
      ))}
    </ol>
  );
}
