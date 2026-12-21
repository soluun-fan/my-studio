import { Move, MoveDiagonal2, MoveHorizontal, MoveVertical } from "lucide-react";
import type { GripDrag } from "../_features/useGripDrag";

const ICONS = { long: MoveVertical, full: MoveHorizontal, wide: MoveHorizontal, move: Move, size: MoveDiagonal2 };

export type GripButtonProps = {
  kind: keyof typeof ICONS;
  /** The word under the grip, its full spoken name, and its value now. */
  text: string; label: string; value: string;
  /** For screen readers; a grip that moves two ways gives the first. */
  range: { value: number; min: number; max: number };
  drag: GripDrag;
  /** Arrow keys: right and down are +1. */
  onStep: (right: number, down: number) => void;
};

const STEPS: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };

/** One round grip on the 3D garment, big enough for a thumb: its word under it, and while it is held, the value above it. */
export default function GripButton({ kind, text, label, value, range, drag, onStep }: GripButtonProps) {
  const Icon = ICONS[kind];
  const press = (event: React.KeyboardEvent) => {
    if (event.key === "Escape" && drag.cancel()) return event.stopPropagation();
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    event.stopPropagation();
    onStep(...step);
  };
  return (
    <button
      type="button" role="slider" aria-label={label} aria-valuemin={range.min} aria-valuemax={range.max} aria-valuenow={range.value} aria-valuetext={value}
      onKeyDown={press} {...drag.handlers}
      className={`group relative flex size-11 touch-none items-center justify-center font-sans outline-none select-none ${drag.isHeld ? "cursor-grabbing" : "cursor-grab"}`}
    >
      <span className={`flex size-9 items-center justify-center rounded-full border-2 border-surface bg-accent text-accent-ink shadow-lg transition group-hover:scale-110 group-focus-visible:ring-3 group-focus-visible:ring-ink ${drag.isHeld ? "scale-115" : ""}`}>
        <Icon className="size-4.5" aria-hidden />
      </span>
      {drag.isHeld
        ? <span className="pointer-events-none absolute bottom-full mb-1 rounded-md bg-ink px-2.5 py-1 text-[15px] font-semibold whitespace-nowrap text-surface tabular-nums shadow-lg">{value}</span>
        : <span className="pointer-events-none absolute top-full -mt-0.5 rounded bg-surface/90 px-1.5 text-[11.5px] font-medium whitespace-nowrap text-ink shadow-sm">{text}</span>}
    </button>
  );
}
