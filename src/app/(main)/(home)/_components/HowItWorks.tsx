import Image from "next/image";
import { STYLE_PRESETS } from "@/lib/constants";
import type { Dictionary } from "@/types/i18n";
import HowStepText from "./HowStepText";
import PatternThumbnail from "./PatternThumbnail";
import PhotoToPatternExample from "./PhotoToPatternExample";
import PrimaryCta from "./PrimaryCta";
import Reveal from "./Reveal";

type HowItWorksProps = {
  text: Dictionary["home"]["how"];
  cta: string;
  patternText: Dictionary["pattern"];
};

/**
 * Create → Fit → Generate on ivory paper, all three with the same garment as the hero, the oversized long-sleeve tee (first-visit
 * review, 2026-12-23: a long-sleeved tee in step 02 beside a short-sleeved pattern in 03 broke "you cut what you see"): its photo beside the
 * pattern drafted for it (the photo card itself is in the hero, never twice), the tee sewn in 3D, and that pattern, large.
 */
export default function HowItWorks({ text, cta, patternText }: HowItWorksProps) {
  const [create, fit, generate] = text.steps;
  const example = STYLE_PRESETS.find(({ slug }) => slug === "oversized-long-sleeve") ?? STYLE_PRESETS[0];

  return (
    <section id="how" data-section="how" className="scroll-mt-16 bg-ivory text-ink-black">
      <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 sm:py-36">
        <Reveal>
          <div className="text-center">
            <p className="text-[11px] font-medium tracking-[0.32em] text-burgundy uppercase">{text.eyebrow}</p>
            <h2 className="mt-5 font-serif text-[48px] leading-[1] font-normal sm:text-[96px]">{text.title}</h2>
          </div>
        </Reveal>

        <div className="mt-20 grid items-center gap-12 border-t border-ink-black/10 pt-16 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <HowStepText step={create} />
          </Reveal>
          <Reveal className="lg:col-span-7" delayMs={120}>
            <PhotoToPatternExample text={text.example} photo={`/models/${example.slug}.jpg`} spec={example.spec} labels={patternText} />
          </Reveal>
        </div>

        <div className="mt-24 grid gap-16 border-t border-ink-black/10 pt-16 md:grid-cols-2 md:gap-10">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden bg-ink-black outline outline-1 outline-offset-[10px] outline-ink-black/15">
              <Image src="/home/tee-form.jpg" alt={text.fitImageAlt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="mt-10">
              <HowStepText step={fit} />
            </div>
          </Reveal>
          <Reveal delayMs={120}>
            <div className="uran light flex aspect-[4/5] items-center justify-center bg-white p-3 outline outline-1 outline-offset-[10px] outline-ink-black/15 sm:p-5">
              <PatternThumbnail spec={example.spec} label={text.patternLabel} labels={patternText} />
            </div>
            <div className="mt-10">
              <HowStepText step={generate} />
            </div>
          </Reveal>
        </div>

        <div className="mt-14 flex justify-center border-t border-ink-black/10 pt-12">
          <PrimaryCta label={cta} place="how" tone="dark" />
        </div>
      </div>
    </section>
  );
}
