import Link from "next/link";
import { ArrowRight } from "lucide-react";
import DeelBlockSvg from "@/components/deel/DeelBlockSvg";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { draftDeel } from "@/lib/deel/draftDeel";
import type { Dictionary } from "@/types/i18n";

type DeelModelCardProps = { text: Dictionary["deel"]["card"]; openLabel: string };

/** Ready-made model card for the traditional women's deel: its drafted block as the picture, opens the deel in the studio. */
export default function DeelModelCard({ text, openLabel }: DeelModelCardProps) {
  const draft = draftDeel(DEEL_DEMO_INPUT);
  return (
    <Link
      href="/studio?garment=deel"
      className="group flex flex-col rounded-2xl border border-line bg-surface p-3 transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <div className="flex aspect-[3/4] items-center justify-center overflow-hidden rounded-xl border border-line bg-surface-2 p-6">
        <DeelBlockSvg draft={draft} className="h-full w-full transition duration-300 group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col px-1.5 pt-4 pb-1.5">
        <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{text.label}</h3>
        <p className="mt-1 flex-1 text-[13px] leading-relaxed text-ink-2">{text.description}</p>
        <div className="mt-4 flex items-end justify-between gap-3">
          <ul className="flex flex-wrap gap-1.5">
            {text.chips.map((chip) => (
              <li key={chip} className="rounded-full border border-line px-2.5 py-0.5 text-[11.5px] font-medium text-ink-2">
                {chip}
              </li>
            ))}
          </ul>
          <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-accent-strong">
            {openLabel}
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}
