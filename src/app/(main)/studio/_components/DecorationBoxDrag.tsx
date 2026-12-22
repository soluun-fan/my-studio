"use client";

import type { DecorationBox } from "@/types/photoDecoration";
import { useBoxDrag } from "../_features/useBoxDrag";

type DecorationBoxDragProps = { label: string; onBox: (box: DecorationBox) => void };

const percent = (share: number) => `${(share * 100).toFixed(2)}%`;

/** Over the photo while copying a decoration (D-82): drag a box round it; the box is drawn as it is dragged. */
export default function DecorationBoxDrag({ label, onBox }: DecorationBoxDragProps) {
  const { box, surface } = useBoxDrag(onBox);
  return (
    <div {...surface} role="application" aria-label={label} title={label} className="absolute inset-0 cursor-crosshair touch-none bg-black/10">
      {box && (
        <span
          style={{ left: percent(box.left), top: percent(box.top), width: percent(box.right - box.left), height: percent(box.bottom - box.top) }}
          className="pointer-events-none absolute border-2 border-dashed border-[var(--accent)] bg-[var(--accent)]/10"
        />
      )}
    </div>
  );
}
