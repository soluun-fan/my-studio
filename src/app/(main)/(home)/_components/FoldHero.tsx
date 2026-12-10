import Link from "next/link";
import type { Dictionary } from "@/types/i18n";
import type { DeelShapes } from "../_features/deelShapes";
import FoldStage from "./FoldStage";

type FoldHeroProps = { text: Dictionary["home"]["hero"]; shapes: DeelShapes };

/** Hero: the words on a narrow column (visible at once), the real deel block unfolding as cloth beside them. */
export default function FoldHero({ text, shapes }: FoldHeroProps) {
  return (
    <section aria-labelledby="hero-title" className="mx-auto grid max-w-[1440px] gap-x-6 gap-y-10 px-4 pt-10 pb-16 sm:px-8 lg:grid-cols-12 lg:items-center lg:pt-4 lg:pb-20">
      <div className="lg:col-span-5">
        <p className="font-tech text-[11.5px] tracking-[0.12em] text-ink-2 uppercase">{text.eyebrow}</p>
        <h1 id="hero-title" className="mt-6 font-display text-[clamp(54px,7.6vw,124px)] leading-[0.9] font-light tracking-[-0.025em] text-ink">
          <span className="block">{text.titleTop}</span>
          <em className="block pl-[0.9em] text-accent italic">{text.titleAccent}</em>
          <span className="block">{text.titleBottom}</span>
        </h1>
        <p className="mt-8 max-w-[30ch] text-[17px] leading-relaxed text-pretty text-ink-2">{text.lead}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
          <Link
            href="/studio?garment=deel"
            className="group inline-flex h-12 items-center gap-3 rounded-full bg-accent px-7 text-[15px] font-medium text-accent-ink transition hover:bg-ink"
          >
            {text.primary}
            <span aria-hidden className="transition group-hover:translate-x-0.5">→</span>
          </Link>
          <a href="#library" className="border-b border-ink pb-0.5 text-[15px] font-medium text-ink transition hover:border-accent hover:text-accent">
            {text.secondary}
          </a>
        </div>
      </div>
      <div className="lg:col-span-7">
        <FoldStage shapes={shapes} text={text} />
        <p className="mt-2 font-tech text-[11px] text-ink-3">{text.caption}</p>
      </div>
    </section>
  );
}
