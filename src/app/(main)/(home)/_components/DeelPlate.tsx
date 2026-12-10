import Link from "next/link";
import DeelBlockSvg from "@/components/deel/DeelBlockSvg";
import type { DeelDraft } from "@/types/deel";
import type { Dictionary } from "@/types/i18n";

type DeelPlateProps = {
  text: Dictionary["homeCatalog"]["library"]["deel"];
  draft: DeelDraft;
  labels: Dictionary["deel"]["labels"];
};

const TONE = { ok: "bg-[#3f7a4c]", warn: "bg-gold", muted: "bg-ink-3" } as const;

/** The deel shown like a work in an exhibition: a large plate of its real block and a full caption with its status. */
export default function DeelPlate({ text, draft, labels }: DeelPlateProps) {
  return (
    <article className="grid gap-10 lg:grid-cols-12 lg:gap-6">
      <figure className="lg:col-span-7">
        <div className="border border-line bg-surface px-6 py-8 sm:px-12 sm:py-12">
          <DeelBlockSvg draft={draft} labels={labels} className="mx-auto h-auto max-h-[640px] w-full" />
        </div>
        <figcaption className="mt-3 font-tech text-[11px] text-ink-3">{text.caption}</figcaption>
      </figure>
      <div className="lg:col-span-4 lg:col-start-9 lg:pt-4">
        <h3 className="font-display text-[clamp(36px,3.6vw,54px)] leading-[0.95] font-light text-ink">{text.name}</h3>
        <p className="mt-2 font-display text-[22px] text-ink-2 italic">{text.sub}</p>
        <dl className="mt-8 divide-y divide-line border-y border-line text-[14px]">
          {text.rows.map((row) => (
            <div key={row.label} className="grid grid-cols-[7.5rem_1fr] gap-4 py-3">
              <dt className="font-tech text-[11.5px] text-ink-3 uppercase">{row.label}</dt>
              <dd className="text-ink">{row.value}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-8 space-y-4">
          {text.status.map((status) => (
            <li key={status.label} className="grid grid-cols-[auto_1fr] gap-x-3 text-[14px] leading-snug">
              <span aria-hidden className={`mt-1.5 size-2 rounded-full ${TONE[status.tone as keyof typeof TONE] ?? TONE.muted}`} />
              <span>
                <strong className="font-semibold text-ink">{status.label}.</strong> <span className="text-ink-2">{status.note}</span>
              </span>
            </li>
          ))}
        </ul>
        <Link
          href="/studio?garment=deel"
          className="group mt-10 inline-flex h-12 items-center gap-3 rounded-full bg-ink px-7 text-[15px] font-medium text-paper transition hover:bg-accent"
        >
          {text.open} <span aria-hidden className="transition group-hover:translate-x-0.5">→</span>
        </Link>
      </div>
    </article>
  );
}
