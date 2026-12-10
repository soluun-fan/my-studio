import type { DeelDraft } from "@/types/deel";
import type { DeelShapes } from "../_features/deelShapes";

type MeasureDrawingProps = { shapes: DeelShapes; example: DeelShapes; points: DeelDraft["points"]; label: string };

// Fixed frame, sized for the largest slider values, so a bigger body really draws a bigger pattern.
const X = 960;
const TOP = -160;
const BOTTOM = 1580;
const NAMES = { A: "A", A1: "A1", A2: "A2", B: "B", C: "C", D: "D", Z: "З" } as const;
const line = { fill: "none", vectorEffect: "non-scaling-stroke" as const };

/** Front of the deel on a 10 cm grid, redrawn from the engine; the example size stays behind as a faint outline. */
export default function MeasureDrawing({ shapes, example, points, label }: MeasureDrawingProps) {
  const grid = [];
  for (let x = -900; x <= 900; x += 100) grid.push(<line key={`x${x}`} x1={x} y1={TOP} x2={x} y2={BOTTOM} stroke="var(--line)" strokeWidth={x % 500 === 0 ? 1.4 : 0.8} vectorEffect="non-scaling-stroke" />);
  for (let y = -100; y <= 1500; y += 100) grid.push(<line key={`y${y}`} x1={-X} y1={y} x2={X} y2={y} stroke="var(--line)" strokeWidth={y % 500 === 0 ? 1.4 : 0.8} vectorEffect="non-scaling-stroke" />);

  return (
    <svg viewBox={`${-X} ${TOP} ${2 * X} ${BOTTOM - TOP}`} role="img" aria-label={label} className="block h-auto w-full">
      {grid}
      <line x1={-X} y1={0} x2={X} y2={0} stroke="var(--gold)" vectorEffect="non-scaling-stroke" />
      <line x1={0} y1={TOP} x2={0} y2={BOTTOM} stroke="var(--gold)" strokeDasharray="10 6" strokeOpacity={0.7} vectorEffect="non-scaling-stroke" />
      {[1, -1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d={example.front} {...line} stroke="var(--ink-3)" strokeDasharray="4 6" />
          <path d={shapes.front} fill="color-mix(in srgb, var(--ink) 5%, transparent)" stroke="var(--ink)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
          <path d={side === 1 ? shapes.enger : shapes.innerNeck} {...line} stroke={side === 1 ? "var(--accent)" : "var(--ink-2)"} strokeDasharray={side === 1 ? undefined : "3 4"} strokeWidth={1.4} />
          {[shapes.waist, shapes.hip].map((guide) => (
            <path key={guide} d={guide} {...line} stroke="var(--gold)" strokeDasharray="5 5" strokeOpacity={0.8} />
          ))}
        </g>
      ))}
      {(Object.keys(NAMES) as (keyof typeof NAMES)[]).map((key) => (
        <g key={key}>
          <circle cx={points[key].x} cy={points[key].y} r={6} fill="var(--ink)" />
          <text x={points[key].x + 12} y={points[key].y - 12} className="svg-label font-tech" fill="var(--ink-2)">
            {NAMES[key]}
          </text>
        </g>
      ))}
    </svg>
  );
}
