import { polylinePath } from "@/lib/deel/polylinePath";
import type { DeelDraft, DeelPointName } from "@/types/deel";

type DeelBlockSvgProps = {
  draft: DeelDraft;
  /** Fold, waist and hip names; leave out for a small picture without words (home card). */
  labels?: { centreFold: string; shoulderFold: string; waist: string; hip: string };
  id?: string;
  className?: string;
};

const POINT_NAMES: Partial<Record<DeelPointName, string>> = { A: "A", A1: "A1", A2: "A2", B: "B", C: "C", C1: "C1", C2: "C2", D: "D", Z: "З", Z1: "З1" };
const line = { fill: "none", vectorEffect: "non-scaling-stroke" as const };

/** The deel quarter block in mm (docs/drafting/deel.md): cutting line, энгэр, necks, construction lines and point names. */
export default function DeelBlockSvg({ draft, labels, id, className }: DeelBlockSvgProps) {
  const { points, outline, enger, innerNeck, backNeck, guides } = draft;
  const pad = labels ? 70 : 20;
  const right = Math.max(points.A2.x, points.H.x);
  const bottom = Math.max(points.B.y, points.H.y);
  const viewBox = `${-pad} ${-pad} ${right + pad * 2} ${bottom + pad * 2}`;
  const text = { fontSize: 22, fill: "var(--ink-2)", fontFamily: "Inter, sans-serif" };

  return (
    <svg id={id} viewBox={viewBox} className={className} role="img" aria-label="deel pattern">
      <path d={polylinePath(outline, true)} style={{ fill: "color-mix(in srgb, var(--accent) 6%, transparent)" }} />
      {guides.map((guide, i) => (
        <path key={i} d={polylinePath([guide.from, guide.to])} {...line} stroke="var(--line-strong)" strokeWidth={1} strokeDasharray="6 5" />
      ))}
      <path d={polylinePath(outline, true)} {...line} stroke="var(--ink)" strokeWidth={labels ? 1.8 : 1.4} />
      <path d={polylinePath(backNeck)} {...line} stroke="var(--select)" strokeWidth={1.5} />
      <path d={polylinePath(innerNeck)} {...line} stroke="var(--accent)" strokeWidth={1.3} strokeDasharray="5 4" />
      <path d={polylinePath(enger)} {...line} stroke="var(--accent)" strokeWidth={labels ? 2 : 1.6} />
      {labels && (
        <g style={text}>
          {(Object.keys(POINT_NAMES) as DeelPointName[]).map((name) => (
            <g key={name}>
              <circle cx={points[name].x} cy={points[name].y} r={3.5} fill="var(--ink)" />
              <text x={points[name].x + 8} y={points[name].y - 8}>{POINT_NAMES[name]}</text>
            </g>
          ))}
          <text x={14} y={bottom * 0.62} transform={`rotate(90 14 ${bottom * 0.62})`}>{labels.centreFold}</text>
          <text x={points.A1.x + 40} y={-14}>{labels.shoulderFold}</text>
          <text x={8} y={draft.waistY - 8}>{labels.waist}</text>
          <text x={8} y={draft.hipY - 8}>{labels.hip}</text>
        </g>
      )}
    </svg>
  );
}
