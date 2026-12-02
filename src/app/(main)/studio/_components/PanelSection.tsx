type PanelSectionProps = { title: string; hint?: string; children: React.ReactNode };

export default function PanelSection({ title, hint, children }: PanelSectionProps) {
  return (
    <section className="border-b border-line px-3 py-3 last:border-b-0">
      <h2 className="text-[11px] font-semibold tracking-[0.08em] text-ink-2 uppercase">{title}</h2>
      {hint && <p className="mt-1 text-[12px] leading-relaxed text-ink-3">{hint}</p>}
      <div className="mt-2.5 space-y-3">{children}</div>
    </section>
  );
}
