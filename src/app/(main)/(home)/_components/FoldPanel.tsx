import { useId } from "react";
import type { CSSProperties, ReactNode } from "react";

type FoldPanelProps = {
  /** viewBox in mm of this quarter's place in the unfolded cloth. */
  viewBox: string;
  style: CSSProperties;
  /** Mirror the drawing across the centre fold (left half). */
  mirror?: boolean;
  /** Inside of the cloth (the back, seen from the front while folded) is a darker red. */
  side: "outside" | "inside";
  shape: string;
  children?: ReactNode;
};

/** One quarter of the hero cloth: the real block outline filled as silk, placed and turned by FoldStage. */
export default function FoldPanel({ viewBox, style, mirror, side, shape, children }: FoldPanelProps) {
  const id = useId();
  const fill = `${id}-silk`;
  return (
    <svg
      viewBox={viewBox}
      aria-hidden
      className="absolute block overflow-visible [backface-visibility:hidden] [transform-style:preserve-3d]"
      style={style}
    >
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="1" y2="1">
          {side === "outside" ? (
            <>
              <stop offset="0" stopColor="#97392d" />
              <stop offset="0.45" stopColor="#7a2920" />
              <stop offset="0.7" stopColor="#8b3227" />
              <stop offset="1" stopColor="#6c231b" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#6c2219" />
              <stop offset="1" stopColor="#541912" />
            </>
          )}
        </linearGradient>
      </defs>
      <g transform={mirror ? "scale(-1 1)" : undefined}>
        <path d={shape} fill={`url(#${fill})`} />
        <path d={shape} fill="none" stroke="rgb(26 24 21 / 0.5)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        {children}
      </g>
    </svg>
  );
}
