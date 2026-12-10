import type { CSSProperties } from "react";
import type { Dictionary } from "@/types/i18n";
import type { DeelShapes } from "../_features/deelShapes";
import { DEEL_COLOURWAYS } from "../_features/deelColourways";
import DisplayTitle from "./DisplayTitle";
import Kicker from "./Kicker";
import Reveal from "./Reveal";
import StatusChip from "./StatusChip";

type DesignShelfProps = { text: Dictionary["homeFeatures"]["designs"]; soon: string; shapes: DeelShapes };

const SHELF = DEEL_COLOURWAYS.slice(0, 3);

export default function DesignShelf({ text, soon, shapes }: DesignShelfProps) {
  return (
    <section id="designs" aria-labelledby="designs-title" className="scroll-mt-16 bg-paper-2">
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Kicker>{text.kicker}</Kicker>
            <DisplayTitle id="designs-title" title={text.title} accent={text.titleAccent} stacked className="mt-6 text-[clamp(42px,5.4vw,90px)] leading-[0.94]" />
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <StatusChip tone="soon">{soon}</StatusChip>
            <p className="mt-4 max-w-[44ch] text-[16px] leading-relaxed text-ink-2">{text.lead}</p>
          </div>
        </div>
        <Reveal className="mt-14 grid gap-6 md:grid-cols-3">
          {SHELF.map((colourway, index) => (
            <article
              key={colourway.id}
              aria-hidden={index > 0}
              className={`fade-in group rounded-[24px] border border-dashed border-line-strong bg-surface/60 p-5 ${index > 0 ? "hidden md:block" : ""}`}
              style={{ "--delay": `${index * 0.12}s` } as CSSProperties}
            >
              <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_50%_40%,var(--surface),var(--surface-3))]">
                <svg viewBox={`${-shapes.width - 60} -60 ${shapes.width * 2 + 120} ${shapes.height + 120}`} className="h-[80%] w-[80%] transition duration-500 group-hover:scale-[1.03]">
                  {[1, -1].map((side) => (
                    <path key={side} d={shapes.front} transform={`scale(${side} 1)`} fill={colourway.swatch} stroke="var(--gold)" strokeWidth="5" strokeLinejoin="round" />
                  ))}
                  <path d={shapes.enger} fill="none" stroke="var(--gold)" strokeWidth="5" />
                </svg>
              </div>
              <p className="mt-5 font-display text-[24px] text-ink">{text.cardTitle}</p>
              <p className="mt-0.5 text-[14px] text-ink-3">{text.cardMeta}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {text.slots.map((slot) => (
                  <li key={slot} className="rounded-full border border-line px-2.5 py-0.5 text-[12px] text-ink-3">
                    {slot}
                  </li>
                ))}
              </ul>
              <button type="button" disabled className="mt-5 h-9 w-full cursor-not-allowed rounded-full border border-line text-[13px] text-ink-3">
                {text.open} <span className="sr-only">({soon})</span>
              </button>
            </article>
          ))}
        </Reveal>
        <p className="mt-8 max-w-[70ch] text-[14px] leading-relaxed text-ink-3">{text.note}</p>
      </div>
    </section>
  );
}
