import Link from "next/link";
import type { Dictionary } from "@/types/i18n";
import StatusChip from "./StatusChip";

type DeelReadingCardProps = {
  text: Dictionary["homeFeatures"]["reading"];
  fields: Dictionary["deelFeature"]["fields"];
  ready: string;
};

export default function DeelReadingCard({ text, fields, ready }: DeelReadingCardProps) {
  return (
    <div className="night relative overflow-hidden rounded-[28px] p-7 sm:p-9">
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[radial-gradient(circle,rgba(35,64,154,0.45),transparent_70%)]" />
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-[32px] leading-tight text-ink">{text.title}</h3>
        <StatusChip tone="ready">{ready}</StatusChip>
      </div>
      <p className="relative mt-3 max-w-[52ch] text-[15px] leading-relaxed text-ink-2">{text.lead}</p>
      <p className="relative mt-7 font-tech text-[12px] tracking-[0.12em] text-gold uppercase">{text.readsTitle}</p>
      <ul className="relative mt-3 flex flex-wrap gap-2">
        {Object.entries(fields).map(([id, label]) => (
          <li key={id} className="rounded-full border border-line-strong px-3 py-1 text-[13px] text-ink">
            {label}
          </li>
        ))}
      </ul>
      <p className="relative mt-6 border-l-2 border-gold pl-4 text-[14px] leading-relaxed text-ink-2">{text.note}</p>
      <Link
        href="/deel"
        className="group relative mt-7 inline-flex items-center gap-2 border-b border-ink-3 pb-0.5 text-[15px] font-medium text-ink transition hover:border-gold hover:text-gold"
      >
        {text.cta}
        <span aria-hidden className="transition group-hover:translate-x-0.5">→</span>
      </Link>
    </div>
  );
}
