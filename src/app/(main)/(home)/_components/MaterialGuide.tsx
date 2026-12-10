import { Download, Save } from "lucide-react";
import type { CSSProperties } from "react";
import type { Dictionary } from "@/types/i18n";
import DisplayTitle from "./DisplayTitle";
import Kicker from "./Kicker";
import Reveal from "./Reveal";
import StatusChip from "./StatusChip";

type MaterialGuideProps = { text: Dictionary["homeFeatures"]["materials"]; status: Dictionary["homeFeatures"]["status"] };

export default function MaterialGuide({ text, status }: MaterialGuideProps) {
  return (
    <section id="materials" aria-labelledby="materials-title" className="scroll-mt-16">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 py-20 sm:px-8 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-4">
          <Kicker>{text.kicker}</Kicker>
          <DisplayTitle id="materials-title" title={text.title} accent={text.titleAccent} stacked className="mt-6 text-[clamp(40px,4.6vw,76px)] leading-[0.95]" />
          <p className="mt-6 max-w-[40ch] text-[16px] leading-relaxed text-ink-2">{text.lead}</p>
          <p className="mt-6 border-l-2 border-gold pl-4 text-[14px] leading-relaxed text-ink-2">{text.honest}</p>
        </div>
        <Reveal className="lg:col-span-8">
          <div className="rounded-[28px] border border-line bg-surface p-6 shadow-[0_30px_80px_-50px_rgba(26,24,21,0.45)] sm:p-9">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
              <StatusChip tone="preview">{text.previewLabel}</StatusChip>
              <div className="flex gap-2">
                {[
                  { label: text.save, Icon: Save },
                  { label: text.download, Icon: Download },
                ].map(({ label, Icon }) => (
                  <button key={label} type="button" disabled className="inline-flex h-9 cursor-not-allowed items-center gap-2 rounded-full border border-line px-4 text-[13px] text-ink-3">
                    <Icon aria-hidden className="size-4" strokeWidth={1.5} />
                    {label}
                    <span className="sr-only">({status.soon})</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-8 py-7 md:grid-cols-3">
              {text.groups.map((group, index) => (
                <div key={group.id} className="fade-in" style={{ "--delay": `${index * 0.12}s` } as CSSProperties}>
                  <p className="font-display text-[26px] text-ink">{group.title}</p>
                  <ul className="mt-3 space-y-2.5">
                    {group.items.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-[14.5px] text-ink">
                        <span aria-hidden className="mt-[3px] size-4 shrink-0 rounded-[4px] border border-line-strong" />
                        <span className="flex-1">
                          {item}
                          {group.id !== "tools" && <span className="block font-tech text-[12px] text-ink-3">{text.pending}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
              {text.meta.map((entry) => (
                <div key={entry.label} className="bg-surface px-4 py-4">
                  <dt className="font-tech text-[12px] tracking-[0.1em] text-ink-3 uppercase">{entry.label}</dt>
                  <dd className="mt-1.5 text-[14px] text-ink-2 italic">{entry.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
