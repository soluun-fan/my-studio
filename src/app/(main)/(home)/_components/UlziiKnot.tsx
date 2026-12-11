import type { CSSProperties } from "react";

type UlziiKnotProps = { className?: string; style?: CSSProperties };

const OUTER = 24;
const INNER = [-8, 8];
const LOOP = 8;

/** The knot's lattice and four corner loops, drawn square and then turned 45°. */
function knotPath() {
  const reach = OUTER + LOOP;
  const lines = [
    ...[-OUTER, OUTER].flatMap((at) => [`M${at} ${-reach}V${reach}`, `M${-reach} ${at}H${reach}`]),
    ...INNER.flatMap((at) => [`M${at} ${-OUTER}V${OUTER}`, `M${-OUTER} ${at}H${OUTER}`]),
  ];
  const loops = [-1, 1].flatMap((sx) =>
    [-1, 1].map((sy) => {
      const sweep = sx * sy > 0 ? 0 : 1;
      return `M${OUTER * sx} ${reach * sy}A${LOOP} ${LOOP} 0 1 ${sweep} ${reach * sx} ${OUTER * sy}`;
    }),
  );
  return [...lines, ...loops].join("");
}

const PATH = knotPath();

/** Өлзий: the endless knot, a double-lined band in currentColor (the paper colour shows between the lines). */
export default function UlziiKnot({ className = "", style }: UlziiKnotProps) {
  return (
    <svg viewBox="-60 -60 120 120" aria-hidden className={className} style={style}>
      <g transform="rotate(45)" fill="none" strokeLinecap="round">
        <path d={PATH} stroke="currentColor" strokeWidth={6} />
        <path d={PATH} stroke="var(--ornament-gap, var(--paper))" strokeWidth={2.4} />
      </g>
    </svg>
  );
}
