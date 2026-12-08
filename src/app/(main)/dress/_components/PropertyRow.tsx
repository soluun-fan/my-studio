type PropertyRowProps = { label: string; children: React.ReactNode };

/** Label/value row of the property editor. */
export default function PropertyRow({ label, children }: PropertyRowProps) {
  return (
    <div className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-2 py-1 text-[12px]">
      <dt className="truncate text-ink-3">{label}</dt>
      <dd className="truncate text-ink tabular-nums">{children}</dd>
    </div>
  );
}
