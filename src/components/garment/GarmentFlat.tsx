import type { DressDesign } from "@/types/dressPattern";
import { flatSketchPaths } from "@/lib/dress/preview/flatSketchPaths";

type GarmentFlatProps = { design: DressDesign; label: string; bodiceOnly?: boolean };

/** Front "flat" of the chosen dress; it redraws whenever a design choice changes. */
export default function GarmentFlat({ design, label, bodiceOnly = false }: GarmentFlatProps) {
  const sketch = flatSketchPaths(design);

  return (
    <svg viewBox={bodiceOnly ? "40 10 80 90" : sketch.viewBox} className="h-full max-h-full w-full" role="img" aria-label={label}>
      <g stroke="var(--piece-stroke)" strokeWidth={0.9} strokeLinejoin="round" strokeLinecap="round">
        {!bodiceOnly && <path d={sketch.skirt} fill="var(--garment-fill, var(--piece-1))" />}
        {design.garment !== "skirt" && <><path d={sketch.bodice} fill="var(--garment-fill, var(--piece-1))" /><path d={sketch.sleeves} fill="var(--garment-fill, var(--piece-1))" /></>}
        <g strokeWidth={0.45} stroke="var(--ink-3)">
          {!bodiceOnly && sketch.folds.map((fold) => (
            <path key={fold} d={fold} fill="none" />
          ))}
        </g>
        <path d={sketch.waistSeam} fill="none" strokeWidth={0.6} strokeDasharray="2 1.5" stroke="var(--seam)" />
      </g>
    </svg>
  );
}
