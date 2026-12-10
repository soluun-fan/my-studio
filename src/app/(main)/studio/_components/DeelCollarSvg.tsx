import { polylinePath } from "@/lib/deel/polylinePath";
import type { Point } from "@/types/pattern";

type DeelCollarSvgProps = { collar: Point[]; foldLabel: string; id: string };

/** Half the stand collar in mm, back centre on the fold at the left. */
export default function DeelCollarSvg({ collar, foldLabel, id }: DeelCollarSvgProps) {
  const pad = 30;
  const width = Math.max(...collar.map((p) => p.x));
  const height = -Math.min(...collar.map((p) => p.y));
  return (
    <svg id={id} viewBox={`${-pad} ${-height - pad} ${width + pad * 2} ${height + pad * 2}`} className="h-auto w-full" role="img" aria-label="deel collar">
      <path d={polylinePath(collar, true)} style={{ fill: "color-mix(in srgb, var(--accent) 6%, transparent)" }} />
      <path d={polylinePath(collar, true)} fill="none" stroke="var(--ink)" strokeWidth={1.8} vectorEffect="non-scaling-stroke" />
      <path d={`M0 ${pad / 2} L0 ${-height - pad / 2}`} fill="none" stroke="var(--line-strong)" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
      <text x={6} y={pad * 0.8} fontSize={14} fill="var(--ink-2)" fontFamily="Inter, sans-serif">
        {foldLabel}
      </text>
    </svg>
  );
}
