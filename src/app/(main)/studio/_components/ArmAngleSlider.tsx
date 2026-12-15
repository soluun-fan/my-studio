import { useState } from "react";

type ArmAngleSliderProps = { label: string; value: number; min: number; max: number; onCommit: (value: number) => void };

/**
 * One joint angle (degrees). The avatar is remade when the slider is let go, not at every step of the drag: each new pose is a new
 * body and a new drape.
 */
export default function ArmAngleSlider({ label, value, min, max, onCommit }: ArmAngleSliderProps) {
  const [dragged, setDragged] = useState<number | null>(null);
  const shown = dragged ?? value;
  const commit = () => { if (dragged !== null && dragged !== value) onCommit(dragged); setDragged(null); };
  return (
    <label className="block space-y-1">
      <span className="flex items-baseline justify-between text-[12px] text-ink-2">
        {label}
        <output className="tabular-nums text-ink">{shown}°</output>
      </span>
      <input type="range" min={min} max={max} step={1} value={shown} aria-valuetext={`${shown}°`}
        onChange={(event) => setDragged(Number(event.target.value))} onPointerUp={commit} onKeyUp={commit} onBlur={commit}
        className="w-full accent-[var(--accent)]" />
    </label>
  );
}
