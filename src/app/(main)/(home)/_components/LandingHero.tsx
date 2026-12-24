import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Dictionary } from "@/types/i18n";
import HeroFigure from "./HeroFigure";
import HeroTitle from "./HeroTitle";
import PhotoPatternCard from "./PhotoPatternCard";

type LandingHeroProps = { text: Dictionary["home"]["landing"]["hero"]; photoText: Dictionary["photo"]; patternText: Dictionary["pattern"] };

const at = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/**
 * The first screen, set like a fashion magazine's opening page (owner's references, 2026-12-24): black type on grey, the photo card
 * (the page's one main call to action) under the headline, and one figure standing on the right over its own pattern. Phones:
 * headline, card, then the figure, so the photo field is on the first screen. Motion is CSS only and still for reduced motion.
 */
export default function LandingHero({ text, photoText, patternText }: LandingHeroProps) {
  return (
    <section data-section="hero" className="relative isolate overflow-hidden bg-fog text-onyx">
      <div className="mx-auto grid max-w-[1440px] px-5 pt-20 sm:px-8 lg:min-h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-6 lg:pt-16">
        <div className="relative z-10 self-center lg:py-12">
          <HeroTitle title={text.title} accent={text.titleAccent} />
          <p className="hero-rise mt-5 max-w-[30rem] text-[16px] leading-relaxed text-onyx/85 sm:text-[18px] max-md:mt-3" style={at(700)}>{text.lead}</p>
          <div className="hero-rise mt-7 max-w-[540px] max-md:mt-5" style={at(850)}>
            <PhotoPatternCard text={photoText} />
          </div>
        </div>
        <div className="relative h-[150vw] max-h-[880px] max-lg:mt-8 lg:h-auto lg:max-h-none lg:min-h-[640px]">
          <HeroFigure alt={text.imageAlt} patternAlt={text.patternAlt} labels={patternText} />
          <Link href="/studio?garment=tee&fit=regular&neckline=crew&sleeve=22&length=70&fabric=jersey&hex=%237a2638&lower=trousers&lowerFit=wide&lowerLength=long&lowerHex=%232e2f33" data-cta="hero-3d"
            className="group absolute right-0 bottom-5 z-10 lg:bottom-8 flex min-h-11 items-center gap-2 bg-onyx px-5 text-[14px] font-medium text-white transition hover:bg-[#3a3a3a]">
            {text.explore}
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
