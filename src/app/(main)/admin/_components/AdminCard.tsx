type AdminCardProps = { title: string; note?: string; children: React.ReactNode };

/** One section of the dashboard: a titled card with an optional line saying what is counted. */
export default function AdminCard({ title, note, children }: AdminCardProps) {
  return (
    <section className="min-w-0 rounded-lg border border-line bg-surface">
      <header className="border-b border-line px-4 py-3">
        <h2 className="text-[14px] font-semibold">{title}</h2>
        {note && <p className="mt-1 max-w-3xl text-[12px] text-ink-2">{note}</p>}
      </header>
      {children}
    </section>
  );
}
