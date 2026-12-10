import { Box, Lightbulb, Ruler, Scissors, ScanSearch, Spool } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Dictionary } from "@/types/i18n";
import DisplayTitle from "./DisplayTitle";
import Kicker from "./Kicker";
import Reveal from "./Reveal";
import StatusChip from "./StatusChip";

type PlatformFlowProps = { text: Dictionary["homeFeatures"]["flow"]; status: Dictionary["homeFeatures"]["status"] };

const ICONS = { idea: Lightbulb, design: ScanSearch, fitting: Box, pattern: Ruler, materials: Spool, creation: Scissors } as const;

export default function PlatformFlow({ text, status }: PlatformFlowProps) {
  return (
    <section id="features" aria-labelledby="features-title" className="scroll-mt-16">
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Kicker>{text.kicker}</Kicker>
            <DisplayTitle id="features-title" title={text.title} accent={text.titleAccent} stacked className="mt-6 text-[clamp(44px,6vw,100px)] leading-[0.92]" />
          </div>
          <p className="max-w-[44ch] text-[16px] leading-relaxed text-ink-2 lg:col-span-4 lg:col-start-9">{text.lead}</p>
        </div>
        <Reveal className="mt-16">
          <ol className="grid border-t border-ink sm:grid-cols-2 lg:grid-cols-6">
            {text.steps.map((step, index) => {
              const Icon = ICONS[step.id as keyof typeof ICONS];
              const ready = step.status === "ready";
              return (
                <li key={step.id} className="fade-in border-b border-line sm:border-r lg:border-b-0 lg:last:border-r-0" style={{ "--delay": `${index * 0.09}s` } as CSSProperties}>
                  <Link href={step.href} className="group flex h-full flex-col gap-5 px-1 py-8 transition sm:px-6 hover:bg-surface">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-display text-[44px] leading-none text-gold-ink">{index + 1}</span>
                      <span aria-hidden className={`grid size-11 place-items-center rounded-full border ${ready ? "border-ink/15 text-ink" : "border-dashed border-gold/60 text-gold-ink"}`}>
                        <Icon className="size-5" strokeWidth={1.4} />
                      </span>
                    </div>
                    <h3 className="font-display text-[28px] leading-tight text-ink">{step.title}</h3>
                    <p className="text-[14.5px] leading-relaxed text-ink-2">{step.text}</p>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                      <StatusChip tone={ready ? "ready" : "soon"}>{ready ? status.ready : status.soon}</StatusChip>
                      {ready && (
                        <span aria-hidden className="text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-accent">
                          →
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
