import type { DressDesign } from "@/types/dressPattern";
import { flatSketchPaths } from "../_features/flatSketchPaths";

type DressFlatSketchProps = { design: DressDesign; label: string };

/** Front "flat" of the chosen dress; it redraws whenever a design choice changes. */
export default function DressFlatSketch({ design, label }: DressFlatSketchProps) {
  const sketch = flatSketchPaths(design);

  return (
    <svg viewBox={sketch.viewBox} className="h-full max-h-full w-full" role="img" aria-label={label}>
      <g stroke="var(--piece-stroke)" strokeWidth={0.9} strokeLinejoin="round" strokeLinecap="round">
        <path d={sketch.skirt} fill="var(--piece-1)" />
        <path d={sketch.bodice} fill="var(--piece-1)" />
        <g strokeWidth={0.45} stroke="var(--ink-3)">
          {sketch.folds.map((fold) => (
            <path key={fold} d={fold} fill="none" />
          ))}
        </g>
        <path d={sketch.waistSeam} fill="none" strokeWidth={0.6} strokeDasharray="2 1.5" stroke="var(--seam)" />
      </g>
    </svg>
  );
}
