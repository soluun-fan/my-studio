import type { Dictionary } from "@/types/i18n";
import HeroFilm from "./HeroFilm";
import PrimaryCta from "./PrimaryCta";

type LandingHeroProps = { text: Dictionary["home"]["landing"]["hero"]; cta: string };

/**
 * The first screen: the studio at work, edge to edge, with the headline and the way in below it on phones and in its lower left corner on
 * wider screens. Only the software is shown here; the ready-made designs have their own section under it (`ModelGrid`).
 */
export default function LandingHero({ text, cta }: LandingHeroProps) {
  return (
    <section data-section="hero" className="relative isolate bg-mist text-ink-black md:aspect-video md:max-h-svh md:min-h-[600px] md:w-full">
      <div className="relative aspect-[4/5] max-h-[62svh] w-full overflow-hidden md:absolute md:inset-0 md:aspect-auto md:max-h-none">
        <HeroFilm text={text} />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-mist via-mist/80 to-transparent md:h-28" />
        {/* Behind the words only (the lower left corner), so the garment itself stays clear. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(58%_78%_at_0%_100%,var(--color-mist)_45%,transparent_100%)] md:block" />
      </div>
      <div className="relative px-5 pt-6 pb-8 sm:px-8 md:absolute md:inset-x-0 md:bottom-0 md:mx-auto md:max-w-[1440px] md:pr-28">
        <h1 className="max-w-xl text-[clamp(32px,9vw,40px)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance md:text-[clamp(36px,3.8vw,60px)]">{text.title}</h1>
        <div className="mt-4 flex flex-col gap-6 md:mt-5 md:items-start">
          <PrimaryCta label={cta} place="hero" tone="dark" className="order-last max-md:h-[52px] max-md:w-full" />
          <p className="text-[15.5px] leading-relaxed text-ink-black/75">{text.lead}</p>
        </div>
      </div>
    </section>
  );
}
