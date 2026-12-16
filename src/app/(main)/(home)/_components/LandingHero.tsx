import Image from "next/image";
import { Check, ChevronDown } from "lucide-react";
import { HERO_IMAGE } from "@/config/heroImage";
import type { Dictionary } from "@/types/i18n";
import PrimaryCta from "./PrimaryCta";

type LandingHeroProps = { text: Dictionary["home"]["landing"]["hero"]; cta: string };

/**
 * The first screen: one full-bleed, zoomed-in picture of a garment sewn in our 3D studio, the name set huge across it
 * and the headline below. A still for now; a film will take the picture's place later (same frame, same overlays).
 * Phones (below md): the whole figure in the top part of the screen fading into black, no big name, shorter copy and a
 * full-width call to action, so everything fits the first screen. The picture's box clips its settling zoom, or the enlarged
 * picture shows as a line under the fade.
 */
export default function LandingHero({ text, cta }: LandingHeroProps) {
  return (
    <section data-section="hero" className="relative isolate flex h-svh min-h-[600px] w-full items-end overflow-hidden bg-black max-md:h-auto max-md:min-h-svh">
      <div className="absolute inset-0 -z-20 overflow-hidden max-md:bottom-auto max-md:h-[64%]">
      <Image
        src={HERO_IMAGE}
        alt={text.imageAlt}
        fill
        preload
        loading="eager"
        sizes="100vw"
        className="landing-hero-zoom scale-[1.4] origin-[50%_80%] object-cover object-[50%_42%] sm:origin-center max-md:scale-100 max-md:object-[50%_30%]"
      />
      <div aria-hidden className="absolute inset-x-0 -bottom-px h-1/2 bg-gradient-to-t from-black via-black/80 to-transparent md:hidden" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,transparent_0%,rgba(0,0,0,0.55)_70%,#000_100%)] max-md:hidden" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-3/4 bg-gradient-to-t from-black via-black/75 to-transparent max-md:hidden" />

      <p
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[42%] -translate-y-1/2 text-center text-[24vw] leading-none font-semibold tracking-[-0.06em] text-white/90 mix-blend-overlay select-none max-md:hidden sm:text-[21vw]"
      >
        URAN
      </p>

      <div className="mx-auto w-full max-w-[1440px] px-5 pb-14 sm:px-8 sm:pb-16 max-md:pb-[max(24px,env(safe-area-inset-bottom))]">
        <p className="text-[12px] font-medium tracking-[0.28em] text-taupe uppercase max-md:tracking-[0.2em] max-md:whitespace-nowrap">{text.eyebrow}</p>
        <div className="mt-4 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between max-md:mt-3 max-md:gap-6">
          <div className="max-w-3xl">
            <h1 className="text-[40px] leading-[1.02] font-semibold tracking-[-0.04em] text-balance text-white sm:text-[64px] max-md:text-[clamp(32px,9vw,40px)] max-md:leading-[1.05] max-md:tracking-tight">{text.title}</h1>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-white/70 sm:text-[18px] max-md:mt-3 max-md:text-[15.5px] max-md:text-white/80">
              <span className="max-md:hidden">{text.lead}</span>
              <span className="md:hidden">{text.leadShort}</span>
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-4 lg:items-end max-md:items-stretch max-md:gap-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <PrimaryCta label={cta} place="hero" className="max-md:h-[52px] max-md:w-full" />
              <a href="#showcase" className="flex min-h-11 items-center max-md:hidden text-[13.5px] text-white/75 underline decoration-white/30 underline-offset-4 transition hover:text-white hover:decoration-white">
                {text.explore}
              </a>
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] text-white/80 max-md:flex-nowrap max-md:justify-center max-md:gap-3 max-md:text-[13px] max-md:whitespace-nowrap">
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
      </div>

      <a
        href="#how"
        aria-label={text.scroll}
        className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 text-white/60 transition hover:text-white sm:block"
      >
        <ChevronDown className="size-5 animate-bounce motion-reduce:animate-none" aria-hidden />
      </a>
    </section>
  );
}
