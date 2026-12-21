import type { CSSProperties } from "react";

type HeroMarkProps = {
  /** Where the mark points, in % of the picture's box (so it stays on the garment at any screen size). */
  at: { x: number; y: number };
  label: string;
  note: string;
  /** When it starts drawing, in ms after the page opens. */
  delay: number;
};

/** A tailor's note pinned to the garment: a dot that pulses, a leader line that grows out of it, a small glass label. */
export default function HeroMark({ at, label, note, delay }: HeroMarkProps) {
  const start = (extra: number) => ({ "--d": `${delay + extra}ms` }) as CSSProperties;
  return (
    <div className="absolute" style={{ left: `${at.x}%`, top: `${at.y}%` }}>
      <span className="hero-fade absolute size-2.5 -translate-1/2 rounded-full bg-ivory shadow-[0_0_0_4px_rgba(247,245,240,0.18)]" style={start(0)}>
        <span className="hero-ping absolute inset-0 rounded-full bg-ivory" />
      </span>
      <div className="absolute top-0 left-0 flex -translate-y-1/2 items-center">
        <span className="hero-leader h-px w-12 bg-gradient-to-r from-ivory to-ivory/40" style={start(250)} />
        <span
          className="hero-rise rounded-lg border border-white/15 bg-black/45 px-3 py-1.5 whitespace-nowrap shadow-[0_8px_24px_-12px_rgba(0,0,0,0.8)] backdrop-blur-md"
          style={start(650)}
        >
          <span className="block text-[12.5px] leading-tight font-semibold text-ivory">{label}</span>
          <span className="block text-[11.5px] leading-tight text-white/60">{note}</span>
        </span>
      </div>
    </div>
  );
}
