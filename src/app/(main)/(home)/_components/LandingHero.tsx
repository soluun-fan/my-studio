import { Check, ChevronDown, Play } from "lucide-react";
import type { CSSProperties } from "react";
import type { Dictionary } from "@/types/i18n";
import HeroFigure from "./HeroFigure";
import HeroPatternSheet from "./HeroPatternSheet";
import HeroTitle from "./HeroTitle";
import PrimaryCta from "./PrimaryCta";

type LandingHeroProps = { text: Dictionary["home"]["landing"]["hero"]; cta: string };

const at = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * The first screen, an atelier spec sheet: the garment sewn in our 3D studio stands whole on the right with its tailor's
 * notes drawing on, the headline rises word by word on the left, and the flat pattern it came from draws itself in a
 * glass card. Phones (below md): the figure across the top fading into black, shorter copy and a full-width call to
 * action, so everything fits the first screen. Every motion is CSS (`landing-hero.css`) and stills for reduced motion.
 */
export default function LandingHero({ text, cta }: LandingHeroProps) {
  return (
    <section data-section="hero" className="relative isolate flex h-svh min-h-[640px] w-full items-end overflow-hidden bg-black lg:items-center max-md:h-auto max-md:min-h-svh">
      <p
        aria-hidden
        className="hero-fade pointer-events-none absolute inset-x-0 top-[9%] -z-30 text-center text-[23vw] leading-none font-bold tracking-[-0.07em] text-transparent select-none [-webkit-text-stroke:1px_rgba(247,245,240,0.09)] max-md:hidden"
        style={at(600)}
      >
        URAN
      </p>
      <HeroFigure text={text} />
      <div aria-hidden className="absolute inset-y-0 left-0 -z-10 hidden w-[60%] bg-gradient-to-r from-black via-black/80 to-transparent lg:block" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-2/5 bg-gradient-to-t from-black via-black/60 to-transparent max-md:hidden" />
      <div aria-hidden className="hero-grain pointer-events-none absolute inset-0 -z-10" />

      <div className="mx-auto w-full max-w-[1440px] px-5 pb-14 sm:px-8 sm:pb-16 lg:pt-14 lg:pb-0 max-md:pb-[max(24px,env(safe-area-inset-bottom))]">
        <div className="max-w-[640px] lg:max-w-[min(640px,46vw)]">
          <p
            className="hero-rise inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-[11.5px] font-medium tracking-[0.22em] text-taupe uppercase backdrop-blur-md max-md:px-3 max-md:tracking-[0.16em] max-md:whitespace-nowrap"
            style={at(80)}
          >
            <span className="relative flex size-1.5">
              <span className="hero-ping absolute inset-0 rounded-full bg-[#e26a40]" />
              <span className="relative size-1.5 rounded-full bg-[#e26a40]" />
            </span>
            {text.eyebrow}
          </p>
          <div className="mt-5 max-md:mt-4">
            <HeroTitle title={text.title} accent={text.titleAccent} />
          </div>
          <p className="hero-rise mt-6 max-w-[34rem] text-[17px] leading-relaxed text-white/70 sm:text-[18.5px] max-md:mt-3 max-md:text-[15.5px] max-md:text-white/80" style={at(950)}>
            <span className="max-md:hidden">{text.lead}</span>
            <span className="md:hidden">{text.leadShort}</span>
          </p>
          <div className="hero-rise mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 max-md:mt-6" style={at(1150)}>
            <PrimaryCta label={cta} place="hero" className="h-14 px-8 text-[15px] shadow-[0_18px_50px_-14px_rgba(247,245,240,0.45)] max-md:h-[52px] max-md:w-full" />
            <a href="#showcase" className="group flex min-h-11 items-center gap-3 text-[14px] font-medium text-white/80 transition hover:text-white max-md:hidden">
              <span className="flex size-10 items-center justify-center rounded-full border border-white/25 transition group-hover:border-white group-hover:bg-white/10">
                <Play className="size-3.5 fill-current" aria-hidden />
              </span>
              {text.explore}
            </a>
          </div>
          <ul className="hero-rise mt-7 flex flex-wrap gap-x-5 gap-y-1 text-[13.5px] text-white/75 max-md:mt-4 max-md:flex-nowrap max-md:justify-center max-md:gap-3 max-md:text-[13px] max-md:whitespace-nowrap" style={at(1300)}>
            {text.trust.map((item, index) => (
              <li key={item} className="flex items-center gap-1.5">
                <Check className="size-3.5 text-taupe" aria-hidden />
                <span className="max-md:hidden">{item}</span>
                <span className="md:hidden">{text.trustShort[index]}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-24 mx-auto hidden max-w-[1440px] flex-col items-end gap-3 px-8 xl:flex">
        <p className="hero-rise flex items-center gap-2 text-[11.5px] tracking-[0.18em] text-white/55 uppercase" style={at(1700)}>
          <span className="h-px w-8 bg-white/30" />
          {text.live}
        </p>
        <HeroPatternSheet title={text.sheet.title} caption={text.sheet.caption} />
      </div>

      <a href="#how" aria-label={text.scroll} className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 text-white/60 transition hover:text-white sm:block">
        <ChevronDown className="size-5 animate-bounce motion-reduce:animate-none" aria-hidden />
      </a>
    </section>
  );
}
