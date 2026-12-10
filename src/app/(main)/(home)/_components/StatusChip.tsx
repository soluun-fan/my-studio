type StatusChipProps = { tone: "ready" | "soon" | "preview"; children: string; className?: string };

const TONES = {
  ready: "border-ok/50 text-ok",
  soon: "border-gold/60 text-gold-ink",
  preview: "border-line-strong text-ink-3",
} as const;

export default function StatusChip({ tone, children, className = "" }: StatusChipProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-tech text-[12px] tracking-[0.06em] uppercase ${TONES[tone]} ${className}`}>
      <span aria-hidden className={`size-1.5 rounded-full ${tone === "ready" ? "bg-ok" : tone === "soon" ? "bg-gold" : "bg-ink-3"}`} />
      {children}
    </span>
  );
}
