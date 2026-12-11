import type { CSSProperties } from "react";
import type { Dictionary } from "@/types/i18n";
import { DEEL_COLOURWAYS } from "../_features/deelColourways";
import PrimaryAction from "./PrimaryAction";
import UgalzScroll from "./UgalzScroll";

type StoryHeroProps = {
  text: Dictionary["home"]["hero"];
  action: string;
  note?: string;
  colours?: Dictionary["homeFeatures"]["fitting"]["colours"];
};

const delay = (seconds: number) => ({ "--delay": `${seconds}s` }) as CSSProperties;
const HERO_COLOURS = DEEL_COLOURWAYS.filter((colourway) => ["red", "royal", "ivory"].includes(colourway.id));

/** The landing's first screen: the motto, headline, what Uran joins together, the two ways in and the three silks. */
export default function StoryHero({ text, action, note, colours }: StoryHeroProps) {
  return (
    <div className="flex h-full flex-col justify-end pb-[7svh] lg:justify-center lg:pb-0">
      <UgalzScroll className="appear mb-4 w-16 text-gold sm:w-20" />
      <p className="appear font-tech text-[12px] tracking-[0.16em] text-gold uppercase sm:text-[12px] sm:tracking-[0.18em]" style={delay(0.1)}>
        {text.eyebrow}
      </p>
      <h1 id="hero-title" className="mt-4 font-display text-[clamp(44px,5.4vw,92px)] sm:mt-5 leading-[0.9] font-light tracking-[-0.025em] text-ink">
        <span className="rise">
          <span style={delay(0.2)}>{text.titleTop}</span>
        </span>
        <span className="rise pl-[0.9em]">
          <span style={delay(0.32)}>
            <em className="text-gold italic">{text.titleAccent}</em>
          </span>
        </span>
        <span className="rise">
          <span style={delay(0.44)}>{text.titleBottom}</span>
        </span>
      </h1>
      <p className="appear mt-5 max-w-[38ch] text-[16px] sm:mt-7 sm:text-[17px] leading-relaxed text-pretty text-ink-2" style={delay(0.7)}>
        {text.lead}
      </p>
      <div className="appear mt-8 flex flex-wrap items-center gap-x-7 gap-y-4" style={delay(0.85)}>
        <PrimaryAction label={action} tone="bone" />
        <a href="#features" className="border-b border-ink-3 pb-0.5 text-[15px] font-medium text-ink transition hover:border-gold hover:text-gold">
          {text.secondary}
        </a>
      </div>
      <div className="appear mt-10 hidden flex-wrap items-center gap-x-5 gap-y-2 sm:flex" style={delay(1.05)}>
        <p className="font-display text-[19px] text-ink-2 italic">{text.motto}</p>
        {colours && (
          <ul className="flex items-center gap-3">
            {HERO_COLOURS.map((colourway) => (
              <li key={colourway.id} className="flex items-center gap-1.5 font-tech text-[12px] tracking-[0.06em] text-ink-3 uppercase">
                <span aria-hidden className="size-2.5 rounded-full ring-1 ring-white/20" style={{ background: colourway.swatch }} />
                {colours[colourway.id]}
              </li>
            ))}
          </ul>
        )}
      </div>
      {note && (
        <details className="appear group mt-6 max-w-[46ch] text-[14px] text-ink-2" style={delay(1.2)}>
          <summary className="inline-flex cursor-pointer list-none items-center gap-2 font-tech text-[12px] tracking-[0.06em] text-ink-2 transition hover:text-gold [&::-webkit-details-marker]:hidden">
            <span aria-hidden className="grid size-5 place-items-center rounded-full border border-current text-[12px]">
              i
            </span>
            {text.noteLabel}
          </summary>
          <p className="mt-3 leading-relaxed">{note}</p>
        </details>
      )}
    </div>
  );
}
