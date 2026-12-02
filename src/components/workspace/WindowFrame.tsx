type WindowFrameProps = {
  title: string;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

/** A docked view window: small title bar, content, and an optional status footer. */
export default function WindowFrame({ title, actions, footer, className = "", children }: WindowFrameProps) {
  return (
    <section className={`flex min-h-0 min-w-0 flex-col bg-canvas ${className}`} aria-label={title}>
      <header className="flex h-8 shrink-0 items-center justify-between gap-2 border-b border-line bg-surface px-3">
        <h2 className="text-[11px] font-semibold tracking-[0.08em] text-ink-2 uppercase">{title}</h2>
        <div className="flex items-center gap-1">{actions}</div>
      </header>
      <div className="relative min-h-0 flex-1">{children}</div>
      {footer && (
        <footer className="flex h-6 shrink-0 items-center gap-4 border-t border-line bg-surface px-3 text-[11px] text-ink-3 tabular-nums">
          {footer}
        </footer>
      )}
    </section>
  );
}
