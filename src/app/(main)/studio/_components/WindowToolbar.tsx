/** `status`: what is on now (the active tool), beside the title. `isGuided`: also shown in the guided studio, which hides window toolbars (D-101). */
type WindowToolbarProps = { title: string; label: string; status?: string; isGuided?: boolean; children: React.ReactNode };

/** A named window's tools; a container, so its tools show their short text only when the window is wide enough for one row. */
export default function WindowToolbar({ title, label, status, isGuided = false, children }: WindowToolbarProps) {
  return (
    <div className={`@container relative z-20 ${isGuided ? "" : "in-[.guided]:hidden"} flex shrink-0 flex-col gap-1 border-b border-line bg-surface px-2 py-2 max-md:order-last max-md:border-t max-md:border-b-0`}>
      <span className="text-[10px] font-semibold tracking-[0.08em] text-ink-3 uppercase">{title}{status && <span aria-live="polite" className="ml-2 tracking-normal normal-case text-accent-strong">· {status}</span>}</span>
      <div role="toolbar" aria-label={label} className="flex flex-wrap items-center gap-0.5 max-md:max-h-24 max-md:overflow-y-auto">{children}</div>
    </div>
  );
}
