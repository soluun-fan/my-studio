import Image from "next/image";
import type { CSSProperties } from "react";
import type { Dictionary } from "@/types/i18n";
import { HISTORY_PHOTOS } from "../_features/historyPhotos";
import HistoryBanner from "./HistoryBanner";
import Reveal from "./Reveal";
import UgalzScroll from "./UgalzScroll";
import UlziiKnot from "./UlziiKnot";

type DeelHistoryProps = { text: Dictionary["deelHistory"] };

const delay = (seconds: number) => ({ "--delay": `${seconds}s` }) as CSSProperties;

/** The deel's story: a photographic banner, then a gold timeline from the Xiongnu to today with a real picture for each era. */
export default function DeelHistory({ text }: DeelHistoryProps) {
  return (
    <section id="history" aria-labelledby="history-title" className="scroll-mt-16">
      <HistoryBanner text={text} />
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 lg:py-28">
        <Reveal threshold={0.12} className="relative">
          <span aria-hidden className="line-grow absolute top-0 left-0 h-full w-px origin-top bg-gold/50 lg:h-px lg:w-full lg:origin-left" />
          <ol className="relative grid gap-12 pl-8 lg:grid-cols-5 lg:gap-6 lg:pt-12 lg:pl-0">
            {text.eras.map((era, index) => {
              const photo = HISTORY_PHOTOS.eras[index];
              return (
                <li key={era.title} className="relative">
                  <Reveal threshold={0.2}>
                    <UlziiKnot
                      style={delay(0.3 + index * 0.15)}
                      className="spin-in absolute top-0.5 -left-[47px] size-7 bg-[var(--paper)] text-gold [--ornament-gap:var(--paper)] lg:-top-[63px] lg:left-0"
                    />
                    <p className="fade-in font-tech text-[12px] tracking-[0.12em] text-gold-ink uppercase" style={delay(0.35 + index * 0.15)}>
                      {era.when}
                    </p>
                    <div
                      style={delay(0.4 + index * 0.15)}
                      className="unveil group relative mt-4 aspect-[4/3] overflow-hidden sm:aspect-[4/5] rounded-2xl bg-[#061a32] shadow-[0_24px_48px_-30px_rgba(20,15,5,0.6)]"
                    >
                      <Image
                        src={photo.src}
                        alt={era.alt}
                        fill
                        sizes="(min-width: 1024px) 18vw, 90vw"
                        className="object-cover group-hover:scale-[1.06]"
                        style={{ objectPosition: photo.position }}
                      />
                      <div aria-hidden className="absolute inset-0 rounded-2xl ring-1 ring-gold/30 ring-inset" />
                    </div>
                    <h3 style={delay(0.6 + index * 0.15)} className="fade-in mt-5 font-display text-[28px] leading-[1.05] text-ink">
                      {era.title}
                    </h3>
                    <p className="fade-in mt-3 text-[14.5px] leading-relaxed text-ink-2" style={delay(0.7 + index * 0.15)}>
                      {era.text}
                    </p>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </Reveal>

        <figure className="relative mt-20 overflow-hidden rounded-[28px] border border-gold/40 bg-gold/[0.07] px-6 py-10 text-center sm:px-12 lg:mt-28">
          <UgalzScroll className="mx-auto w-24 text-gold" />
          <figcaption className="mt-5 font-tech text-[12px] tracking-[0.14em] text-gold-ink uppercase">{text.sayingTitle}</figcaption>
          <blockquote className="mx-auto mt-4 max-w-[40ch] font-display text-[clamp(24px,2.6vw,36px)] leading-snug text-ink italic">
            {text.saying}
          </blockquote>
        </figure>
        <p className="mt-8 max-w-[90ch] text-[12px] leading-relaxed text-ink-3">{text.credit}</p>
      </div>
    </section>
  );
}
