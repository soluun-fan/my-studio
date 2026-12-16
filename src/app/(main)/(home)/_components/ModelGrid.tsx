import { STYLE_PRESETS } from "@/lib/constants";
import type { Dictionary } from "@/types/i18n";
import LookbookFeature from "./LookbookFeature";
import ModelCard from "./ModelCard";
import Reveal from "./Reveal";

/** On phones, one card of the sideways row: most of the width, so the next one peeks in. */
const CARD = "max-md:mt-0 max-md:w-[80%] max-md:shrink-0 max-md:snap-start";

type ModelGridProps = {
  text: Dictionary["home"]["models"];
  studioText: Dictionary["studio"];
};

/**
 * "Explore designs" as a lookbook on ivory: the construction study as a wide spread, then the ready-made tops. On phones the
 * four cards are one row that scrolls sideways and snaps to each card (CSS only).
 */
export default function ModelGrid({ text, studioText }: ModelGridProps) {
  return (
    <section id="models" data-section="models" className="scroll-mt-16 bg-ivory text-ink-black">
      <div className="mx-auto max-w-[1440px] border-t border-ink-black/10 px-5 py-24 sm:px-8 sm:py-36">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[12px] font-semibold tracking-[0.28em] text-ink-black/70 uppercase">{text.eyebrow}</p>
            <h2 className="mt-4 text-[40px] leading-[1.02] font-semibold tracking-[-0.04em] sm:text-[64px]">{text.title}</h2>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-ink-black/60">{text.lead}</p>
        </Reveal>

        <div className="max-md:-mx-5 max-md:mt-12 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:scroll-px-5 max-md:gap-4 max-md:overflow-x-auto max-md:px-5 max-md:pb-2 max-md:[scrollbar-width:none]">
        <Reveal className={`mt-16 ${CARD}`}>
          <LookbookFeature study={text.study} openLabel={text.open} />
        </Reveal>

        <div className="mt-20 grid gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 max-md:contents">
          {STYLE_PRESETS.map((preset, index) => (
            <Reveal key={preset.slug} delayMs={index * 100} className={CARD}>
              <ModelCard
                preset={preset}
                text={studioText.presets[preset.slug]}
                category={text.topsTag}
                startLabel={text.startWith[preset.slug]}
                studioText={studioText}
              />
            </Reveal>
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}
