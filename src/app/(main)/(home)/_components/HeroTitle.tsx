import type { CSSProperties } from "react";

type HeroTitleProps = { title: string; accent: string };

/** The headline in the page's large serif, two lines, the second in italics; each line rises into place in turn. */
export default function HeroTitle({ title, accent }: HeroTitleProps) {
  const line = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
  return (
    <h1 className="font-serif text-[clamp(46px,13.4vw,84px)] leading-[0.92] font-medium tracking-[-0.03em] text-onyx lg:text-[clamp(72px,7.6vw,118px)]">
      <span className="hero-rise block" style={line(200)}>{title}</span>
      <span className="hero-rise block italic" style={line(380)}>{accent}</span>
    </h1>
  );
}
