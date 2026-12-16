import type { PointerEvent } from "react";

type SplitHandleProps = { split: number; label: string; onSplit: (split: number) => void };

/** Step (share of the middle) of one arrow-key press on the divider. */
const STEP = 0.02;

/** The divider between the 3D and 2D windows: dragged (or moved with the arrow keys) to give one more room; double-click evens them. */
export default function SplitHandle({ split, label, onSplit }: SplitHandleProps) {
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const middle = event.currentTarget.parentElement?.getBoundingClientRect();
    if (!middle || event.buttons !== 1) return;
    onSplit((event.clientX - middle.left) / middle.width);
  };
  return (
    <div role="separator" aria-orientation="vertical" aria-label={label} aria-valuenow={Math.round(split * 100)} aria-valuemin={25} aria-valuemax={75} tabIndex={0}
      onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)} onPointerMove={drag} onDoubleClick={() => onSplit(0.5)}
      onKeyDown={(event) => { if (event.key === "ArrowLeft") onSplit(split - STEP); if (event.key === "ArrowRight") onSplit(split + STEP); }}
      className="relative z-10 hidden w-1.5 shrink-0 cursor-col-resize bg-line transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none lg:block" />
  );
}
