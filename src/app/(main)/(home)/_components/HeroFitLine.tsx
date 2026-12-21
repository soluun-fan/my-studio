import type { CSSProperties } from "react";

type HeroFitLineProps = {
  /** Left end, right end and height of the line, in % of the picture's box. */
  from: number;
  to: number;
  y: number;
  label: string;
  delay: number;
};

/** A dimension line across the garment, like a tape measure on a spec sheet: ticks at both ends, the label under it. */
export default function HeroFitLine({ from, to, y, label, delay }: HeroFitLineProps) {
  const start = (extra: number) => ({ "--d": `${delay + extra}ms` }) as CSSProperties;
  return (
    <div className="absolute" style={{ left: `${from}%`, width: `${to - from}%`, top: `${y}%` }}>
      <div className="hero-span relative h-px bg-taupe" style={start(0)}>
        <span className="absolute top-1/2 left-0 h-3 w-px -translate-y-1/2 bg-taupe" />
        <span className="absolute top-1/2 right-0 h-3 w-px -translate-y-1/2 bg-taupe" />
      </div>
      <p
        className="hero-rise mx-auto mt-2 w-max rounded-full border border-taupe/40 bg-black/55 px-2.5 py-0.5 text-[11.5px] font-medium tracking-wide text-taupe backdrop-blur-md"
        style={start(500)}
      >
        ↔ {label}
      </p>
    </div>
  );
}
