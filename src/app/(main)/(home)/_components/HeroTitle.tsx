import type { CSSProperties } from "react";

type HeroTitleProps = { title: string; accent: string };

/** The headline: each word rises out of a blur in turn; the second line is lit ivory-to-taupe with a slow passing light. */
export default function HeroTitle({ title, accent }: HeroTitleProps) {
  const lead = title.split(" ");
  const lit = accent.split(" ");
  const word = (index: number) => ({ "--d": `${250 + index * 110}ms` }) as CSSProperties;
  return (
    <h1 className="text-[clamp(32px,9vw,42px)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-white md:text-[60px] lg:text-[clamp(56px,4.8vw,80px)] lg:leading-[0.98]">
      <span className="block">
        {lead.map((part, index) => (
          <span key={`${part}-${index}`} className="hero-rise inline-block pr-[0.22em]" style={word(index)}>
            {part}
          </span>
        ))}
      </span>
      <span className="block">
        {lit.map((part, index) => (
          <span key={`${part}-${index}`} className="hero-rise inline-block pr-[0.22em] pb-[0.08em]" style={word(lead.length + index)}>
            <span className="hero-accent">{part}</span>
          </span>
        ))}
      </span>
    </h1>
  );
}
