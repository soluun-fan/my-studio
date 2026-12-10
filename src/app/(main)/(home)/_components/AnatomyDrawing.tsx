import type { DeelShapes } from "../_features/deelShapes";

type AnatomyDrawingProps = { shapes: DeelShapes; active: string; label: string };

const COLLAR_Y = -230;
const line = { fill: "none", vectorEffect: "non-scaling-stroke" as const };

/** Which real path(s) each anatomy part lights up, and on which half (1 right, -1 left). */
function partPaths(shapes: DeelShapes, part: string): { d: string; sides: number[] }[] {
  switch (part) {
    case "collar":
      return [{ d: shapes.collar, sides: [1, -1] }];
    case "enger":
      return [{ d: shapes.enger, sides: [1] }];
    case "innerNeck":
      return [{ d: shapes.innerNeck, sides: [-1] }];
    case "shoulderFold":
      return [{ d: `M0 0H${shapes.width}`, sides: [1, -1] }];
    case "sleeve":
      return [{ d: shapes.sleeve, sides: [1, -1] }];
    case "underarm":
      return [{ d: shapes.underarm, sides: [1, -1] }];
    case "side":
      return [{ d: shapes.sideHem, sides: [1, -1] }];
    default:
      return [{ d: shapes.hip, sides: [1, -1] }];
  }
}

/** The whole deel front (and its collar laid above) in ink, with the chosen part drawn in heritage red. */
export default function AnatomyDrawing({ shapes, active, label }: AnatomyDrawingProps) {
  const W = shapes.width + 30;
  const lit = partPaths(shapes, active);
  return (
    <svg viewBox={`${-W} ${COLLAR_Y - 90} ${2 * W} ${shapes.height - COLLAR_Y + 120}`} role="img" aria-label={label} className="block h-auto w-full">
      <line x1={0} y1={COLLAR_Y - 80} x2={0} y2={shapes.height + 20} stroke="var(--gold)" strokeDasharray="8 6" vectorEffect="non-scaling-stroke" />
      {[1, -1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d={shapes.front} fill="var(--surface)" stroke="var(--ink)" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
          <path d={side === 1 ? shapes.enger : shapes.innerNeck} {...line} stroke="var(--ink-3)" strokeDasharray={side === 1 ? undefined : "3 4"} />
          <path d={shapes.hip} {...line} stroke="var(--line-strong)" strokeDasharray="5 5" />
          <g transform={`translate(0 ${COLLAR_Y})`}>
            <path d={shapes.collar} fill="var(--surface)" stroke="var(--ink)" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
          </g>
        </g>
      ))}
      {lit.flatMap((path) =>
        path.sides.map((side) => (
          <g key={`${path.d}${side}`} transform={`scale(${side} 1) translate(0 ${active === "collar" ? COLLAR_Y : 0})`}>
            <path
              d={path.d}
              fill={active === "sleeve" || active === "collar" ? "color-mix(in srgb, var(--accent) 14%, transparent)" : "none"}
              stroke="var(--accent)"
              strokeWidth={3}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        )),
      )}
    </svg>
  );
}
