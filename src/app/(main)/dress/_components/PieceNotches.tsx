import type { Notch } from "@/types/dressPattern";

/** Notch depth into the seam allowance from the cut line, in mm (D-18). */
const NOTCH_DEPTH_MM = 6;

/** Balance marks as short cuts from the cut line into the allowance, drawn with the cut line. */
export default function PieceNotches({ notches }: { notches: Notch[] }) {
  return (
    <g className="layer-cut" stroke="var(--piece-stroke)" strokeWidth={0.9} strokeLinecap="round">
      {notches.flatMap((notch) => Array.from({ length: notch.count ?? 1 }, (_, index) => {
        const outer = notch.allowance_mm;
        const inner = Math.max(0, notch.allowance_mm - NOTCH_DEPTH_MM);
        return (
          <line
            key={`${notch.edgeId}-${index}`}
            x1={notch.at.x - index * 3 * notch.normal.y + notch.normal.x * outer}
            y1={notch.at.y + index * 3 * notch.normal.x + notch.normal.y * outer}
            x2={notch.at.x - index * 3 * notch.normal.y + notch.normal.x * inner}
            y2={notch.at.y + index * 3 * notch.normal.x + notch.normal.y * inner}
          />
        );
      }))}
    </g>
  );
}
