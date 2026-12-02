import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { DEFAULT_SPEC } from "@/lib/constants";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { Dictionary } from "@/types/i18n";
import WindowFrame from "@/components/workspace/WindowFrame";
import PatternThumbnail from "./PatternThumbnail";

type HomeHeroProps = { text: Dictionary["home"]["hero"]; patternText: Dictionary["pattern"] };

export default function HomeHero({ text, patternText }: HomeHeroProps) {
  const pattern = draftPattern(DEFAULT_SPEC);
  const capEase = pattern.sleeveCapLength - pattern.armholeLength;

  return (
    <section className="mx-auto grid max-w-[1280px] items-center gap-12 px-4 pt-14 pb-16 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:pt-20">
      <div>
        <span className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-2.5 py-1 text-[11.5px] font-medium text-ink-2">
          <span className="size-1.5 rounded-full bg-accent" />
          {text.eyebrow}
        </span>
        <h1 className="mt-5 text-[44px] leading-[1.05] font-semibold tracking-[-0.03em] sm:text-[60px]">
          {text.titleStart} <span className="text-accent">{text.titleAccent}</span>
        </h1>
        <p className="mt-5 max-w-[34rem] text-[16px] leading-relaxed text-ink-2">{text.lead}</p>
        <div className="mt-8 flex flex-wrap gap-2.5">
          <Link href="/studio" className="flex h-10 items-center gap-2 rounded-md bg-accent px-5 text-[14px] font-semibold text-accent-ink transition hover:brightness-110">
            {text.start}
            <ArrowRight className="size-4" />
          </Link>
          <a href="#models" className="flex h-10 items-center rounded-md border border-line-strong px-5 text-[14px] font-medium text-ink transition hover:bg-surface-2">
            {text.browse}
          </a>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-line-strong shadow-[0_30px_70px_-30px_rgba(16,24,40,0.28)]">
        <WindowFrame
          title={text.windowTitle}
          footer={
            <span className="flex items-center gap-1.5 text-ok">
              <Check className="size-3.5" />
              {fillTemplate(text.capNote, { ease: capEase.toFixed(1) })}
            </span>
          }
        >
          <div className="cutting-mat aspect-[4/3] p-6">
            <PatternThumbnail spec={DEFAULT_SPEC} label={text.start} labels={patternText} />
          </div>
        </WindowFrame>
      </div>
    </section>
  );
}
