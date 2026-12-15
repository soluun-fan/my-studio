import { useRef } from "react";
import type { PiecePlacement, Point } from "@/types/pattern";
import { useSegmentDrag } from "../_features/useSegmentDrag";

/** Pixels on screen: the grip's radius. */
const GRIP_PX = 5;
const plus = (a: Point, b: Point): Point => ({ x: a.x + b.x, y: a.y + b.y });

type CurveGripProps = {
  at: Point; scale: number; placement?: PiecePlacement; label: string;
  /** Both handles' offsets from the chord's thirds when grabbed; `which` of them this grip moves. */
  offsets: [Point, Point]; which: number;
  onBend: (c1: Point, c2: Point) => void;
};

/** One round curve handle: dragging it moves that handle by the pointer's travel, the other stays. */
export default function CurveGrip({ at, scale, placement, label, offsets, which, onBend }: CurveGripProps) {
  const grabbed = useRef(offsets);
  const { handlers } = useSegmentDrag(scale, {
    onGrab: () => { grabbed.current = offsets; },
    onTravel: (travel) => {
      const [c1, c2] = grabbed.current;
      onBend(which === 0 ? plus(c1, travel) : c1, which === 1 ? plus(c2, travel) : c2);
    },
    onClick: () => {},
  }, placement);
  const radius = GRIP_PX / scale;
  return (
    <g role="button" tabIndex={0} aria-label={label} style={{ cursor: "grab", touchAction: "none", outline: "none" }} className="group" {...handlers}>
      <title>{label}</title>
      <circle cx={at.x} cy={at.y} r={radius * 2} fill="transparent" />
      <circle cx={at.x} cy={at.y} r={radius} strokeWidth={radius * 0.35} style={{ fill: "var(--surface)", stroke: "var(--accent-strong)" }}
        className="group-hover:[fill:var(--accent)] group-focus-visible:[stroke:var(--ink)]" />
    </g>
  );
}
