import { polylinePath } from "@/lib/deel/polylinePath";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { DeelCollar } from "@/types/deel";

type DeelCollarSvgProps = { collar: DeelCollar; text: { fold: string; shoulder: string; info: string }; id: string };

const cm = (mm: number) => (mm / 10).toFixed(1);

/** Half the stand collar in mm, back centre on the fold at the left, with its shoulder notch and its measurements. */
export default function DeelCollarSvg({ collar, text, id }: DeelCollarSvgProps) {
  const { outline, shoulderNotch, base, front, textbookLength } = collar;
  const pad = 30;
  const width = Math.max(...outline.map((p) => p.x));
  const height = -Math.min(...outline.map((p) => p.y));
  const baseLength = base.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - base[i].x, p.y - base[i].y), 0);
  const frontHeight = front.at(-1)!.y - front[0].y;
  const info = fillTemplate(text.info, { length: cm(baseLength), textbook: cm(textbookLength), back: cm(height), front: cm(Math.abs(frontHeight)) });
  return (
    <figure>
      <svg id={id} viewBox={`${-pad} ${-height - pad} ${width + pad * 2} ${height + pad * 2}`} className="h-auto w-full" role="img" aria-label="deel collar">
        <path d={polylinePath(outline, true)} style={{ fill: "color-mix(in srgb, var(--accent) 6%, transparent)" }} />
        <path d={polylinePath(outline, true)} fill="none" stroke="var(--ink)" strokeWidth={1.8} vectorEffect="non-scaling-stroke" />
        <path d={`M0 ${pad / 2} L0 ${-height - pad / 2}`} fill="none" stroke="var(--line-strong)" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
        <path d={`M${shoulderNotch.x} ${shoulderNotch.y + 10} L${shoulderNotch.x} ${shoulderNotch.y - 8}`} stroke="var(--accent-strong)" strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
        <text x={shoulderNotch.x} y={pad * 0.75} fontSize={8} fill="var(--accent-strong)" textAnchor="middle" fontFamily="Inter, sans-serif">
          {text.shoulder}
        </text>
        <text x={4} y={-height - pad * 0.3} fontSize={8} fill="var(--ink-2)" fontFamily="Inter, sans-serif">
          {text.fold}
        </text>
      </svg>
      <figcaption className="mt-2 text-[12px] leading-relaxed text-ink-2">{info}</figcaption>
    </figure>
  );
}
