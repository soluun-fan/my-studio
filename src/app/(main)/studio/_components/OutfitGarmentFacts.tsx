"use client";

import { useMemo } from "react";
import { patternDxf } from "@/lib/dxf/patternDxf";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { estimateYardage } from "@/lib/pattern/estimateYardage";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { withHeadOpening } from "@/lib/pattern/withHeadOpening";
import { downloadFile } from "@/lib/projects/downloadFile";
import type { OutfitGarment } from "@/types/outfit";
import { buildSewingSteps } from "../_features/buildSewingSteps";
import { garmentFileName } from "../_features/garmentFileName";

type OutfitGarmentFactsProps = { garment: OutfitGarment; name: string };

/**
 * One outfit garment's own pattern (D-65): the fabric it needs, its pieces and sewing steps, and its pattern as a DXF file, drafted
 * as the studio would draft it in its fabric. Printing it or reading its steps is done by editing it.
 */
export default function OutfitGarmentFacts({ garment, name }: OutfitGarmentFactsProps) {
  const t = useDictionary(), o = t.outfit;
  const made = useMemo(() => {
    const spec = withHeadOpening(garment.spec, garment.fabric);
    const pattern = draftPattern(spec), yardage = estimateYardage(pattern);
    return { pattern, yardage, steps: buildSewingSteps(spec, t.sewing, yardage.layout).length };
  }, [garment.spec, garment.fabric, t.sewing]);
  const saveDxf = () => downloadFile(patternDxf(made.pattern, garmentKind(garment.spec)), garmentFileName(name, "dxf"), "application/dxf");
  return (
    <div className="ml-2 space-y-0.5 border-l border-line py-1 pl-2 text-[11px] text-ink-2">
      <p>{fillTemplate(o.needs, { length: String(Math.ceil(made.yardage.lengthCm)), width: String(made.yardage.fabricWidthCm) })}</p>
      <p>{fillTemplate(o.pieces, { count: String(made.pattern.pieces.length) })} · {fillTemplate(o.steps, { count: String(made.steps) })}</p>
      <button type="button" onClick={saveDxf} className="rounded border border-line px-1.5 py-0.5 text-[11px] hover:bg-surface-3">{o.dxf}</button>
      <p className="text-ink-3">{o.printHint}</p>
    </div>
  );
}
