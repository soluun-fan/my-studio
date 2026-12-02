import { Printer, Ruler, Sparkles } from "lucide-react";
import type { Dictionary } from "@/types/i18n";

const ICONS = [Sparkles, Ruler, Printer];

export default function HowItWorks({ text }: { text: Dictionary["home"]["how"] }) {
  return (
    <section id="how" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-12 sm:px-8">
      <h2 className="text-[28px] font-semibold tracking-[-0.02em]">{text.title}</h2>
      <ol className="mt-6 grid gap-5 md:grid-cols-3">
        {text.steps.map((step, index) => {
          const Icon = ICONS[index] ?? Sparkles;
          return (
            <li key={step.title} className="rounded-lg border border-line bg-surface p-5">
              <div className="flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-md bg-surface-3 text-accent">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="text-[12px] font-semibold text-ink-3 tabular-nums">0{index + 1}</span>
              </div>
              <h3 className="mt-5 text-[16px] font-semibold text-ink">{step.title}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">{step.text}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
