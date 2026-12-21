import Image from "next/image";
import { DEFAULT_SPEC, STYLE_PRESETS } from "@/lib/constants";
import type { Dictionary } from "@/types/i18n";
import HowStepText from "./HowStepText";
import PatternThumbnail from "./PatternThumbnail";
import PhotoPatternCard from "./PhotoPatternCard";
import PrimaryCta from "./PrimaryCta";
import Reveal from "./Reveal";

type HowItWorksProps = {
  text: Dictionary["home"]["how"];
  cta: string;
  photoText: Dictionary["photo"];
  presetText: Dictionary["studio"]["presets"];
  patternText: Dictionary["pattern"];
};

/**
 * Create → Fit → Generate on ivory paper. Each step shows the real thing: the working photo/description form, a tee
 * sewn in 3D, and the pattern actually drafted for the default measurements.
 */
export default function HowItWorks({ text, cta, photoText, presetText, patternText }: HowItWorksProps) {
  const [create, fit, generate] = text.steps;
  const examples = STYLE_PRESETS.map((preset) => ({ href: `/studio?model=${preset.slug}`, label: presetText[preset.slug].label }));

  return (
    <section id="how" data-section="how" className="scroll-mt-16 bg-ivory text-ink-black">
      <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28">
        <Reveal>
          <p className="text-[12px] font-semibold tracking-[0.28em] text-ink-black/70 uppercase">{text.eyebrow}</p>
          <h2 className="mt-4 text-[44px] leading-[1] font-semibold tracking-[-0.045em] sm:text-[72px]">{text.title}</h2>
        </Reveal>

        <div className="mt-14 grid items-center gap-10 border-t border-ink-black/10 pt-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <HowStepText step={create} />
          </Reveal>
          <Reveal className="uran light landing-accent lg:col-span-7" delayMs={120}>
            <PhotoPatternCard text={photoText} examples={examples} />
          </Reveal>
        </div>

        <div className="mt-14 grid gap-12 border-t border-ink-black/10 pt-12 md:grid-cols-2 md:gap-10">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden bg-ink-black md:aspect-[6/5]">
              <Image src="/home/tee-form.jpg" alt={text.fitImageAlt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="mt-6">
              <HowStepText step={fit} />
            </div>
          </Reveal>
          <Reveal delayMs={120}>
            <div className="uran light flex aspect-[4/5] items-center justify-center border border-ink-black/10 bg-white p-8 sm:p-12 md:aspect-[6/5]">
              <PatternThumbnail spec={DEFAULT_SPEC} label={text.patternLabel} labels={patternText} />
            </div>
            <div className="mt-6">
              <HowStepText step={generate} />
            </div>
          </Reveal>
        </div>

        <div className="mt-12 flex justify-center border-t border-ink-black/10 pt-10">
          <PrimaryCta label={cta} place="how" tone="dark" />
        </div>
      </div>
    </section>
  );
}
