import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { Dictionary } from "@/types/i18n";

type LandingHeroProps = { text: Dictionary["home"]["landing"]["hero"] };

/**
 * The first screen: one full-bleed, zoomed-in picture of a garment sewn in our 3D studio, the name set huge across it
 * and the headline below. A still for now; a film will take the picture's place later (same frame, same overlays).
 */
export default function LandingHero({ text }: LandingHeroProps) {
  return (
    <section className="relative isolate flex h-svh min-h-[600px] w-full items-end overflow-hidden bg-black">
      <Image
        src="/home/hero-ruffle.jpg"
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
        <p className="text-[11.5px] font-medium tracking-[0.28em] text-taupe uppercase">{text.eyebrow}</p>
        <div className="mt-4 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <h1 className="text-[40px] leading-[1.02] font-semibold tracking-[-0.04em] text-balance text-white sm:text-[64px]">{text.title}</h1>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-white/70 sm:text-[18px]">{text.lead}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <a
              href="#showcase"
              className="flex h-12 items-center rounded-full border border-white/25 px-6 text-[14px] font-medium text-white/90 backdrop-blur-sm transition hover:border-white/50 hover:text-white"
            >
              {text.explore}
            </a>
            <Link
              href="/studio"
              className="group flex h-12 items-center gap-2 rounded-full bg-ivory px-7 text-[14px] font-semibold text-ink-black transition hover:bg-white"
            >
              {text.start}
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
        </div>
      </div>

      <a
        href="#showcase"
        aria-label={text.scroll}
        className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 text-white/40 transition hover:text-white/80 sm:block"
      >
        <ChevronDown className="size-5 animate-bounce motion-reduce:animate-none" aria-hidden />
      </a>
    </section>
  );
}
