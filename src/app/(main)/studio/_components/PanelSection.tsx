import { Info } from "lucide-react";

type PanelSectionProps = { title: string; hint?: string; children: React.ReactNode };

/** A titled group in a side panel; its help is an ⓘ beside the title (a tooltip on hover, read out by screen readers). */
export default function PanelSection({ title, hint, children }: PanelSectionProps) {
  return (
    <section className="border-b border-line px-3 py-3 last:border-b-0">
      <h2 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.08em] text-ink-2 uppercase">
        {title}
        {hint && (
          <span title={hint} className="relative cursor-help font-normal tracking-normal normal-case text-ink-3 hover:text-ink-2">
            <Info className="size-3" aria-hidden />
            <span className="sr-only">{hint}</span>
          </span>
        )}
      </h2>
      <div className="mt-2.5 space-y-3">{children}</div>
    </section>
  );
}
