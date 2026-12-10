/** Small technical label above a section title, with a short gold rule (the fold mark). */
export default function Kicker({ children, className = "" }: { children: string; className?: string }) {
  return (
    <p className={`flex items-center gap-3 font-tech text-[12.5px] tracking-[0.12em] text-gold-ink uppercase ${className}`}>
      <span aria-hidden className="h-px w-8 bg-gold" />
      {children}
    </p>
  );
}
