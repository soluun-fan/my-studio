import Link from "next/link";
import type { Dictionary } from "@/types/i18n";

type StoryFinaleProps = { text: Dictionary["clothStory"] };

/** Last screen of the story: the finished deel turning, and the way into the studio. */
export default function StoryFinale({ text }: StoryFinaleProps) {
  return (
    <div className="flex h-full flex-col justify-end pb-[8svh] lg:justify-center lg:pb-0">
      <h2 className="font-display text-[clamp(44px,5.6vw,96px)] leading-[0.9] font-light tracking-[-0.02em] text-ink">
        <span className="block">{text.finale.title}</span>
        <em className="block text-gold italic">{text.finale.titleAccent}</em>
      </h2>
      <p className="mt-6 max-w-[34ch] text-[16px] leading-relaxed text-pretty text-ink-2">{text.finale.lead}</p>
      <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
        <Link
          href="/studio?garment=deel"
          className="group inline-flex h-12 items-center gap-3 rounded-full bg-[var(--bone)] px-7 text-[15px] font-medium text-[var(--night)] transition hover:bg-gold"
        >
          {text.finale.primary}
          <span aria-hidden className="transition group-hover:translate-x-0.5">→</span>
        </Link>
        <a href="#garment" className="border-b border-ink-3 pb-0.5 text-[15px] font-medium text-ink transition hover:border-gold hover:text-gold">
          {text.finale.secondary}
        </a>
      </div>
      <p className="mt-10 max-w-[44ch] font-tech text-[11px] leading-relaxed text-ink-3">{text.note}</p>
    </div>
  );
}
