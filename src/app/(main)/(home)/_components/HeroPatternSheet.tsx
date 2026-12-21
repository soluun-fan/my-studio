import { FileDown } from "lucide-react";
import type { CSSProperties } from "react";

type HeroPatternSheetProps = { title: string; caption: string };

/** The flat pieces behind the 3D top, simplified: bodice front and back, a flared sleeve and the gathered strip, with grainlines. */
const PIECES = [
  "M10 18 L46 14 Q52 30 50 44 L52 70 L12 72 Q8 44 10 18 Z",
  "M60 14 L96 18 Q98 44 94 72 L58 70 L60 44 Q58 30 60 14 Z",
  "M108 70 Q114 30 132 14 Q150 30 156 70 Q132 78 108 70 Z",
  "M166 12 Q178 40 166 70 L188 72 Q200 40 188 10 Z",
];
const GRAINLINES = ["M31 26 V60", "M78 26 V60", "M132 28 V62", "M177 24 V60"];

/** A small glass card: the pattern sheet drawing itself, "Pattern ready · A4 · true scale". Pieces are a picture, not the real draft. */
export default function HeroPatternSheet({ title, caption }: HeroPatternSheetProps) {
  const at = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
  return (
    <div
      aria-hidden
      className="hero-rise w-[248px] rounded-2xl border border-white/12 bg-white/[0.04] p-3.5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl"
      style={at(1900)}
    >
      <div className="rounded-xl bg-[linear-gradient(rgba(247,245,240,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(247,245,240,0.05)_1px,transparent_1px)] bg-[size:12px_12px] p-2">
        <svg viewBox="0 0 200 84" className="h-auto w-full" fill="none">
          {PIECES.map((d, index) => (
            <path key={d} d={d} pathLength={1} className="hero-stroke" stroke="#b8a58a" strokeWidth={1.3} strokeLinejoin="round" style={at(2100 + index * 220)} />
          ))}
          {GRAINLINES.map((d, index) => (
            <path key={d} d={d} pathLength={1} className="hero-stroke" stroke="#f7f5f0" strokeOpacity={0.45} strokeWidth={0.8} strokeDasharray="3 3" style={at(2900 + index * 120)} />
          ))}
        </svg>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-[13px] font-semibold text-ivory">{title}</p>
          <p className="text-[11.5px] text-white/55">{caption}</p>
        </div>
        <span className="flex size-8 items-center justify-center rounded-full bg-ivory text-ink-black">
          <FileDown className="size-4" />
        </span>
      </div>
    </div>
  );
}
