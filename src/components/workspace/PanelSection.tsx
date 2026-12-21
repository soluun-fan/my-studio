type PanelSectionProps = { title: string; /** Help shown on hover, instead of a paragraph in the panel. */ hint?: string; meta?: React.ReactNode; defaultOpen?: boolean; children: React.ReactNode };

/** Collapsible group in a side panel (native <details>, so it needs no client state). */
export default function PanelSection({ title, hint, meta, defaultOpen = true, children }: PanelSectionProps) {
  return (
    <details open={defaultOpen} className="group border-b border-line">
      <summary title={hint} className="flex h-8 cursor-pointer list-none items-center gap-2 px-3 text-[11px] font-semibold tracking-[0.08em] text-ink-2 uppercase select-none hover:text-ink [&::-webkit-details-marker]:hidden">
        <span className="text-[9px] text-ink-3 transition group-open:rotate-90">▶</span>
        <span className="flex-1">{title}</span>
        {meta && <span className="font-normal tracking-normal normal-case text-ink-3">{meta}</span>}
      </summary>
      <div className="px-3 pb-3">{children}</div>
    </details>
  );
}
