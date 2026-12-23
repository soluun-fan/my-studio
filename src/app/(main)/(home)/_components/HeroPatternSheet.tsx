import { FileDown } from "lucide-react";
import type { CSSProperties } from "react";

type HeroPatternSheetProps = { title: string; caption: string };

/** The flat pieces behind the 3D tee, simplified: front and back (a deeper neck in front), the long sleeve and the neckband, with grainlines. */
const PIECES = [
  "M8 16 L20 12 Q29 22 38 12 L50 16 L52 74 L6 74 Z",
  "M60 16 L72 12 Q81 15 90 12 L102 16 L104 74 L58 74 Z",
  "M112 22 Q133 6 154 22 L147 76 L119 76 Z",
  "M164 38 H196 V48 H164 Z",
];
const GRAINLINES = ["M29 28 V64", "M81 26 V64", "M133 26 V68", "M169 43 H191"];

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
