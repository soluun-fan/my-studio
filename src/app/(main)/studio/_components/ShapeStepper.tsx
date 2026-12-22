import { Minus, Plus } from "lucide-react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { GarmentSpec } from "@/types/pattern";
import type { ShapeKey, ShapeTarget } from "@/types/shaping";
import { shapeRange } from "../_features/shapeRange";
import { shapeValueText } from "../_features/shapeValueText";

type ShapeStepperProps = { shapeKey: ShapeKey; now: GarmentSpec; target: ShapeTarget; onPress: (key: ShapeKey, way: 1 | -1) => void };

const ROUND = "flex size-9 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface-2 text-ink transition enabled:hover:border-accent enabled:hover:bg-accent-soft disabled:opacity-35";

/** One number of what is being shaped, with a button for less and one for more; nothing when it has no such number. */
export default function ShapeStepper({ shapeKey, now, target, onPress }: ShapeStepperProps) {
  const t = useDictionary().shaping, range = shapeRange(now, target, shapeKey);
  if (!range) return null;
  const [less, more] = { long: [t.shorter, t.longer], wide: [t.narrower, t.wider], full: [t.flatter, t.fuller], count: [t.fewer, t.more] }[shapeKey];
  return (
    <div role="group" aria-label={t.grips[shapeKey]} className="flex min-w-0 items-center justify-between gap-1.5">
      <button type="button" aria-label={less} title={less} disabled={range.value <= range.min} onClick={() => onPress(shapeKey, -1)} className={ROUND}><Minus className="size-4" aria-hidden /></button>
      <span className="min-w-16 text-center leading-tight"><span className="block text-[11.5px] text-ink-2">{t.grips[shapeKey]}</span><span className="text-[14px] font-semibold whitespace-nowrap tabular-nums">{shapeValueText(shapeKey, range.value, t)}</span></span>
      <button type="button" aria-label={more} title={more} disabled={range.value >= range.max} onClick={() => onPress(shapeKey, 1)} className={ROUND}><Plus className="size-4" aria-hidden /></button>
    </div>
  );
}
