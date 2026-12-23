import { ChevronDown } from "lucide-react";

type StepAdvancedProps = { title: string; hint: string; children: React.ReactNode };

/**
 * «Нарийвчилсан» under a step (D-102): what Pro mode's tabs and columns held for this step, closed until asked for, so the
 * step looks as plain as before. A native <details>: no client state, and closed again when the step changes (keyed by step).
 */
export default function StepAdvanced({ title, hint, children }: StepAdvancedProps) {
  return (
    <details className="group border-t border-line">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-3 select-none hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
        <span className="flex-1">
          <span className="block text-[13px] font-semibold text-ink">{title}</span>
          <span className="block text-[12px] leading-snug text-ink-3">{hint}</span>
        </span>
        <ChevronDown className="size-4 text-ink-3 transition group-open:rotate-180" aria-hidden />
      </summary>
      <div className="border-t border-line">{children}</div>
    </details>
  );
}
