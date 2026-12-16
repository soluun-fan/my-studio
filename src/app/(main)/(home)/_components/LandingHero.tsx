import Image from "next/image";
import { Check, ChevronDown } from "lucide-react";
import { HERO_IMAGE } from "@/config/heroImage";
import type { Dictionary } from "@/types/i18n";
import PrimaryCta from "./PrimaryCta";

type LandingHeroProps = { text: Dictionary["home"]["landing"]["hero"]; cta: string };

/**
 * The first screen: one full-bleed, zoomed-in picture of a garment sewn in our 3D studio, the name set huge across it
 * and the headline below. A still for now; a film will take the picture's place later (same frame, same overlays).
 */
export default function LandingHero({ text, cta }: LandingHeroProps) {
  return (
    <section data-section="hero" className="relative isolate flex h-svh min-h-[600px] w-full items-end overflow-hidden bg-black">
      <Image
        src={HERO_IMAGE}
        alt={text.imageAlt}
        fill
        preload
        loading="eager"
        sizes="100vw"
        className="landing-hero-zoom -z-20 scale-[1.4] origin-[50%_80%] object-cover object-[50%_42%] sm:origin-center"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,transparent_0%,rgba(0,0,0,0.55)_70%,#000_100%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-3/4 bg-gradient-to-t from-black via-black/75 to-transparent" />

      <p
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[42%] -translate-y-1/2 text-center text-[24vw] leading-none font-semibold tracking-[-0.06em] text-white/90 mix-blend-overlay select-none sm:text-[21vw]"
      >
        URAN
      </p>

      <div className="mx-auto w-full max-w-[1440px] px-5 pb-14 sm:px-8 sm:pb-16">
        <p className="text-[12px] font-medium tracking-[0.28em] text-taupe uppercase">{text.eyebrow}</p>
        <div className="mt-4 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <h1 className="text-[40px] leading-[1.02] font-semibold tracking-[-0.04em] text-balance text-white sm:text-[64px]">{text.title}</h1>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-white/70 sm:text-[18px]">{text.lead}</p>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-4 lg:items-end">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <PrimaryCta label={cta} place="hero" />
              <a href="#showcase" className="flex min-h-11 items-center text-[13.5px] text-white/75 underline decoration-white/30 underline-offset-4 transition hover:text-white hover:decoration-white">
                {text.explore}
              </a>
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] text-white/80">
              {text.trust.map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check className="size-3.5 text-taupe" aria-hidden />
                  {item}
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
