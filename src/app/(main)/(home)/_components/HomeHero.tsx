import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DEFAULT_SPEC } from "@/lib/constants";
import type { Dictionary } from "@/types/i18n";
import { heroStats } from "../_features/heroStats";
import HeroStats from "./HeroStats";
import Squiggle from "./illustrations/Squiggle";
import HeroVisual from "./HeroVisual";

type HomeHeroProps = {
  text: Dictionary["home"]["hero"];
  measurementLabels: Dictionary["studio"]["measurements"];
  patternText: Dictionary["pattern"];
};

export default function HomeHero({ text, measurementLabels, patternText }: HomeHeroProps) {
  const stats = heroStats(DEFAULT_SPEC);

  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="cutting-mat absolute inset-0 -z-20 opacity-70 [mask-image:radial-gradient(ellipse_80%_70%_at_70%_30%,black,transparent_75%)]"
      />
      <div className="mx-auto grid max-w-[1280px] items-center gap-16 px-4 pt-14 pb-24 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:pt-24 lg:pb-32">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[12px] font-medium text-ink-2 shadow-sm">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent/60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            {text.eyebrow}
          </span>
          <h1 className="mt-6 text-[44px] leading-[1.02] font-semibold tracking-[-0.035em] text-balance sm:text-[64px]">
            {text.titleStart} <span className="relative inline-block text-accent">
              {text.titleAccent}
              <Squiggle className="absolute -bottom-3 left-0 h-4 w-full" />
            </span>
          </h1>
          <p className="mt-6 max-w-[34rem] text-[17px] leading-relaxed text-pretty text-ink-2">{text.lead}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/studio"
              className="group flex h-11 items-center gap-2 rounded-md bg-accent px-6 text-[14.5px] font-semibold text-accent-ink shadow-[0_10px_24px_-10px_var(--accent)] transition hover:brightness-110"
            >
              {text.start}
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </Link>
            <a
              href="#models"
              className="flex h-11 items-center rounded-md border border-line-strong bg-surface px-6 text-[14.5px] font-medium text-ink transition hover:bg-surface-2"
            >
              {text.browse}
            </a>
          </div>
          <HeroStats stats={stats} text={text} />
        </div>

        <HeroVisual spec={DEFAULT_SPEC} capEaseCm={stats.capEaseCm} text={text} measurementLabels={measurementLabels} patternText={patternText} />
      </div>
    </section>
  );
}
