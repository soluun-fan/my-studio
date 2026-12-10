import type { ReactNode } from "react";

type StoryChapterProps = { kicker: string; title: string; body: string; children?: ReactNode };

/** One chapter's words, set beside the cloth: a mono kicker, a serif title, a short paragraph. */
export default function StoryChapter({ kicker, title, body, children }: StoryChapterProps) {
  return (
    <div className="flex h-full flex-col justify-end pb-[9svh] lg:justify-center lg:pb-0">
      <p className="font-tech text-[11.5px] tracking-[0.14em] text-gold uppercase">{kicker}</p>
      <h2 className="mt-4 font-display text-[clamp(36px,4.4vw,72px)] leading-[0.95] font-light tracking-[-0.02em] text-balance text-ink">{title}</h2>
      <p className="mt-5 max-w-[38ch] text-[16px] leading-relaxed text-pretty text-ink-2">{body}</p>
      {children}
    </div>
  );
}
