import { useId } from "react";
import type { FabricPhysics } from "@/types/fabric";
import { tuningScale } from "../_features/tuningScale";

type FabricPropertySliderProps = { property: keyof FabricPhysics; label: string; hint?: string; value: number; isEdited: boolean; onChange: (value: number) => void };

/** One physical property of the fabric in plain words: its name, one line on what it does, its value, and a slider over its range. */
export default function FabricPropertySlider({ property, label, hint, value, isEdited, onChange }: FabricPropertySliderProps) {
  const id = useId();
  const scale = tuningScale(property);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-semibold text-ink">{label}</label>
        <output htmlFor={id} className={`text-[13px] tabular-nums ${isEdited ? "font-semibold text-accent-strong" : "text-ink-2"}`}>{value}</output>
      </div>
      {hint && <p className="mb-1.5 text-[12px] leading-snug text-ink-3">{hint}</p>}
      <input id={id} type="range" min={0} max={scale.steps} value={scale.toPosition(value)} aria-valuetext={String(value)}
        onChange={(event) => onChange(scale.toValue(Number(event.target.value)))} className="h-2 w-full cursor-pointer accent-accent" />
    </div>
  );
}
