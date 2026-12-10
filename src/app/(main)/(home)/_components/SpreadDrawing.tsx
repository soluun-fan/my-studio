import type { DeelDraft } from "@/types/deel";
import type { DeelShapes } from "../_features/deelShapes";

type SpreadDrawingProps = {
  shapes: DeelShapes;
  points: DeelDraft["points"];
  labels: { garment: string; pattern: string; fold: string; unit: string };
};

const NAMES = { A: "A", A1: "A1", A2: "A2", B: "B", C: "C", D: "D", Z: "З", Z1: "З1" } as const;
const cm = (mm: number) => (mm / 10).toFixed(1).replace(/\.0$/, "");
const line = { fill: "none", vectorEffect: "non-scaling-stroke" as const };

/** The deel front split on the centre fold: the sewn garment on the left page, its real draft on the right page. */
export default function SpreadDrawing({ shapes, points, labels }: SpreadDrawingProps) {
  const W = shapes.width + 110;
  const dims = [
    { d: `M0 -40H${points.A2.x}`, x: points.A2.x / 2, y: -58, anchor: "middle", text: `${cm(points.A2.x)} ${labels.unit}` },
    { d: `M${points.A2.x + 30} 0V${points.D.y}`, x: points.A2.x + 44, y: points.D.y / 2 + 6, anchor: "start", text: cm(points.D.y) },
    { d: `M${points.H.x + 50} 0V${points.B.y}`, x: points.H.x + 64, y: points.B.y - 60, anchor: "start", text: `${cm(points.B.y)} ${labels.unit}` },
    { d: `M0 ${points.C.y + 110}H${points.A1.x}`, x: points.A1.x / 2, y: points.C.y + 96, anchor: "middle", text: cm(points.A1.x) },
  ] as const;

  return (
    <svg viewBox={`${-W} -150 ${2 * W} ${shapes.height + 200}`} role="img" aria-label={`${labels.garment} / ${labels.pattern}`} className="block h-auto w-full overflow-visible">
      <g className="unfold-left">
        <g transform="scale(-1 1)">
          <path d={shapes.front} fill="var(--cloth)" />
          <path d={shapes.enger} {...line} stroke="var(--gold)" strokeWidth={1.5} />
        </g>
      </g>
      <line x1={0} y1={-150} x2={0} y2={shapes.height + 50} stroke="var(--gold)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <line x1={-W} y1={0} x2={W} y2={0} stroke="var(--gold)" strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
      <path d={shapes.front} {...line} stroke="var(--ink)" strokeWidth={1.4} className="draw-line" style={{ ["--len" as string]: 6000 }} />
      <path d={shapes.enger} {...line} stroke="var(--accent)" strokeWidth={1.6} className="draw-line" style={{ ["--len" as string]: 900, ["--delay" as string]: "0.5s" }} />
      <path d={shapes.innerNeck} {...line} stroke="var(--ink-2)" strokeDasharray="3 4" className="fade-in" style={{ ["--delay" as string]: "0.8s" }} />
      {[shapes.waist, shapes.hip].map((guide) => (
        <path key={guide} d={guide} {...line} stroke="var(--gold)" strokeDasharray="5 5" className="fade-in" style={{ ["--delay" as string]: "0.9s" }} />
      ))}
      <g className="fade-in" style={{ ["--delay" as string]: "1.1s" }}>
        {(Object.keys(NAMES) as (keyof typeof NAMES)[]).map((key) => (
          <g key={key}>
            <circle cx={points[key].x} cy={points[key].y} r={5} fill="var(--ink)" />
            <text x={points[key].x + 10} y={points[key].y - 10} className="svg-label font-tech" fill="var(--ink-2)">
              {NAMES[key]}
            </text>
          </g>
        ))}
        {dims.map((dim) => (
          <g key={dim.d}>
            <path d={dim.d} {...line} stroke="var(--gold)" />
            <text x={dim.x} y={dim.y} textAnchor={dim.anchor} className="svg-label font-tech" fill="var(--gold-ink)">
              {dim.text}
            </text>
          </g>
        ))}
      </g>
      <text x={-30} y={-110} textAnchor="end" className="svg-label font-tech" fill="var(--ink-2)">{labels.garment.toUpperCase()}</text>
      <text x={30} y={-110} className="svg-label font-tech" fill="var(--ink-2)">{labels.pattern.toUpperCase()}</text>
      <text x={14} y={shapes.height + 40} className="svg-label font-tech" fill="var(--gold-ink)">{labels.fold}</text>
    </svg>
  );
}
