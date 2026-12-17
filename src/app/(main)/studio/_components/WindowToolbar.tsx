type WindowToolbarProps = { title: string; label: string; children: React.ReactNode };

/**
 * The band across the top of a CLO-style window: its name (from 1536 px; before that only for screen readers), then its tools.
 * The guided studio (`.guided` on the page) hides it: its steps carry what a beginner needs. When the window is narrow its tools scroll sideways instead of spilling over the next window. On phones it sits under the window.
 */
export default function WindowToolbar({ title, label, children }: WindowToolbarProps) {
  return (
    <div className="relative z-20 in-[.guided]:hidden flex h-10 shrink-0 items-center gap-1 overflow-x-auto overscroll-x-contain border-b border-line bg-surface px-2 [scrollbar-width:none] max-md:order-last max-md:h-12 max-md:border-t max-md:border-b-0 max-md:overflow-x-auto max-md:overscroll-x-contain">
      <span className="mr-2 shrink-0 whitespace-nowrap text-[11px] font-semibold max-2xl:sr-only max-md:not-sr-only tracking-[0.08em] text-ink-3 uppercase">{title}</span>
      <div role="toolbar" aria-label={label} className="flex shrink-0 items-center gap-0.5 max-md:gap-3 max-md:px-1.5">{children}</div>
    </div>
  );
}
