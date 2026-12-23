import { Check, ChevronDown, Play } from "lucide-react";
import type { CSSProperties } from "react";
import type { Dictionary } from "@/types/i18n";
import HeroFigure from "./HeroFigure";
import HeroPatternSheet from "./HeroPatternSheet";
import HeroTitle from "./HeroTitle";
import PhotoPatternCard from "./PhotoPatternCard";

type LandingHeroProps = { text: Dictionary["home"]["landing"]["hero"]; photoText: Dictionary["photo"]; examples: { href: string; label: string }[] };

const at = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * The first screen is the way in: the headline, then the photo card (choose, drop or paste a tee photo; the page's one main
 * call to action), the trust line and a small link to the 3D showcase. The garment sewn in our 3D studio stands on the right
 * with its tailor's notes drawing on, and the flat pattern draws itself in a glass card. Phones (below md): headline, card,
 * then the figure under them, so the photo field is on the first screen. Every motion is CSS (`landing-hero.css`) and stills
 * for reduced motion.
 */
export default function LandingHero({ text, photoText, examples }: LandingHeroProps) {
  return (
    <section data-section="hero" className="relative isolate flex min-h-svh w-full items-end overflow-hidden bg-black lg:items-center max-md:flex-col max-md:items-stretch">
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

      <div className="mx-auto w-full max-w-[1440px] px-5 pt-28 pb-14 sm:px-8 sm:pb-16 lg:py-24 max-md:order-1 max-md:pt-[72px] max-md:pb-2">
        <div className="max-w-[600px] lg:max-w-[min(560px,44vw)]">
          <p
            className="hero-rise max-md:hidden inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-[11.5px] font-medium tracking-[0.22em] text-taupe uppercase backdrop-blur-md max-md:px-3 max-md:tracking-[0.16em] max-md:whitespace-nowrap"
            style={at(80)}
          >
            <span className="relative flex size-1.5">
              <span className="hero-ping absolute inset-0 rounded-full bg-[#e26a40]" />
              <span className="relative size-1.5 rounded-full bg-[#e26a40]" />
            </span>
            {text.eyebrow}
          </p>
          <div className="mt-5 max-md:mt-0">
            <HeroTitle title={text.title} accent={text.titleAccent} />
          </div>
          <p className="hero-rise mt-5 max-w-[34rem] text-[17px] leading-relaxed text-white/70 sm:text-[18px] max-md:mt-2 max-md:text-[15px] max-md:leading-snug max-md:text-white/80" style={at(800)}>
            <span className="max-md:hidden">{text.lead}</span>
            <span className="md:hidden">{text.leadShort}</span>
          </p>
          <div className="hero-rise mt-7 max-md:mt-4" style={at(950)}>
            <PhotoPatternCard text={photoText} examples={examples} />
          </div>
          <div className="hero-rise mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 max-md:mt-3" style={at(1100)}>
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[13.5px] text-white/75 max-md:gap-x-3 max-md:text-[13px]">
              {text.trust.map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check className="size-3.5 text-taupe" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
            <a href="#showcase" className="group flex min-h-11 items-center gap-2 text-[13px] font-medium text-white/65 transition hover:text-white">
              <Play className="size-3 fill-current" aria-hidden />
              <span className="underline-offset-4 group-hover:underline">{text.explore}</span>
            </a>
          </div>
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
