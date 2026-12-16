type WindowToolbarProps = { title: string; label: string; children: React.ReactNode };

/** The band across the top of a CLO-style window: its name, then its tools. On phones it sits under the window and scrolls sideways. */
export default function WindowToolbar({ title, label, children }: WindowToolbarProps) {
  return (
    <div className="relative z-20 flex h-10 shrink-0 items-center gap-1 border-b border-line bg-surface px-2 max-md:order-last max-md:h-12 max-md:border-t max-md:border-b-0 max-md:overflow-x-auto max-md:overscroll-x-contain">
      <span className="mr-2 text-[11px] max-md:shrink-0 max-md:whitespace-nowrap font-semibold tracking-[0.08em] text-ink-3 uppercase">{title}</span>
      <div role="toolbar" aria-label={label} className="flex items-center gap-0.5 max-md:shrink-0 max-md:gap-3 max-md:px-1.5">{children}</div>
    </div>
  );
}
