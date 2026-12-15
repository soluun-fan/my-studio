import { STYLE_PRESETS } from "@/lib/constants";
import type { Dictionary } from "@/types/i18n";
import LookbookFeature from "./LookbookFeature";
import ModelCard from "./ModelCard";
import Reveal from "./Reveal";

type ModelGridProps = {
  text: Dictionary["home"]["models"];
  studioText: Dictionary["studio"];
};

/** "Explore designs" as a lookbook on ivory: the construction study as a wide spread, then the ready-made tops. */
export default function ModelGrid({ text, studioText }: ModelGridProps) {
  return (
    <section id="models" className="scroll-mt-16 bg-ivory text-ink-black">
      <div className="mx-auto max-w-[1440px] border-t border-ink-black/10 px-5 py-24 sm:px-8 sm:py-36">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11.5px] font-semibold tracking-[0.28em] text-ink-black/45 uppercase">{text.eyebrow}</p>
            <h2 className="mt-4 text-[40px] leading-[1.02] font-semibold tracking-[-0.04em] sm:text-[64px]">{text.title}</h2>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-ink-black/60">{text.lead}</p>
        </Reveal>

        <Reveal className="mt-16">
          <LookbookFeature study={text.study} openLabel={text.open} />
        </Reveal>

        <div className="mt-20 grid gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {STYLE_PRESETS.map((preset, index) => (
            <Reveal key={preset.slug} delayMs={index * 100}>
              <ModelCard
                preset={preset}
                text={studioText.presets[preset.slug]}
                category={text.topsTag}
                openLabel={text.open}
                studioText={studioText}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
