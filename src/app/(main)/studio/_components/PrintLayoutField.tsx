type PrintLayoutFieldProps = { label: string; children: React.ReactNode };

/** One labelled control of the print's layout. */
export default function PrintLayoutField({ label, children }: PrintLayoutFieldProps) {
  return (
    <div className="space-y-1">
      <p className="text-[11px] text-ink-3">{label}</p>
      {children}
    </div>
  );
}
