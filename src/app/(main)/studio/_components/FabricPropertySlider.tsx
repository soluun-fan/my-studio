import { useId } from "react";
import type { FabricPhysics } from "@/types/fabric";
import { tuningScale } from "../_features/tuningScale";

type FabricPropertySliderProps = { property: keyof FabricPhysics; label: string; value: number; isEdited: boolean; onChange: (value: number) => void };

/** One physical property of the fabric: its name, its value, and a slider over its range. */
export default function FabricPropertySlider({ property, label, value, isEdited, onChange }: FabricPropertySliderProps) {
  const id = useId();
  const scale = tuningScale(property);
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-[12px]">
        <label htmlFor={id} className="text-ink-2">{label}</label>
        <output htmlFor={id} className={`tabular-nums ${isEdited ? "font-semibold text-accent-strong" : "text-ink"}`}>{value}</output>
      </div>
      <input id={id} type="range" min={0} max={scale.steps} value={scale.toPosition(value)} aria-valuetext={String(value)}
        onChange={(event) => onChange(scale.toValue(Number(event.target.value)))} className="w-full accent-[var(--accent)]" />
    </div>
  );
}
