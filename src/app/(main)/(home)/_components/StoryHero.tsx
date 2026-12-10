import Link from "next/link";
import type { Dictionary } from "@/types/i18n";

type StoryHeroProps = { text: Dictionary["home"]["hero"]; story: Dictionary["clothStory"] };

/** The landing's first screen: headline, what the generator does, and the way in, over the finished deel. */
export default function StoryHero({ text, story }: StoryHeroProps) {
  return (
    <div className="flex h-full flex-col justify-end pb-[8svh] lg:justify-center lg:pb-0">
      <p className="font-tech text-[11.5px] tracking-[0.14em] text-ink-2 uppercase">{text.eyebrow}</p>
      <h1 id="hero-title" className="mt-5 font-display text-[clamp(44px,7.4vw,128px)] leading-[0.88] font-light tracking-[-0.025em] text-ink">
        <span className="block">{text.titleTop}</span>
        <em className="block pl-[0.9em] text-gold italic">{text.titleAccent}</em>
        <span className="block">{text.titleBottom}</span>
      </h1>
      <p className="mt-7 max-w-[36ch] text-[17px] leading-relaxed text-pretty text-ink-2">{text.lead}</p>
      <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
        <Link
          href="/deel"
          className="group inline-flex h-12 items-center gap-3 rounded-full bg-[var(--bone)] px-7 text-[15px] font-medium text-[var(--night)] transition hover:bg-gold"
        >
          {text.primary}
          <span aria-hidden className="transition group-hover:translate-x-0.5">→</span>
        </Link>
        <a href="#garment" className="border-b border-ink-3 pb-0.5 text-[15px] font-medium text-ink transition hover:border-gold hover:text-gold">
          {story.more}
        </a>
      </div>
      <p className="mt-10 hidden max-w-[44ch] font-tech sm:block text-[11px] leading-relaxed text-ink-3">{story.note}</p>
    </div>
  );
}
