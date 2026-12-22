"use client";

import { useState, type PointerEvent } from "react";
import type { DecorationBox } from "@/types/photoDecoration";

type Share = { x: number; y: number };

/** The least width and height (shares of the photo) of a box worth cutting: smaller is a slip of the pointer. */
const LEAST = 0.015;

const shareOf = (event: PointerEvent<HTMLElement>): Share => {
  const rect = event.currentTarget.getBoundingClientRect();
  const clamp = (value: number) => Math.min(1, Math.max(0, value));
  return { x: clamp((event.clientX - rect.left) / rect.width), y: clamp((event.clientY - rect.top) / rect.height) };
};

/**
 * A box dragged on the photo (D-82: copying a decoration), in shares of it: drawn while the pointer is pressed and handed on
 * (`onBox`) once, when it is let go, so one box is one change of the design.
 */
export function useBoxDrag(onBox: (box: DecorationBox) => void) {
  const [corners, setCorners] = useState<{ from: Share; to: Share } | null>(null);
  const box = corners && { left: Math.min(corners.from.x, corners.to.x), top: Math.min(corners.from.y, corners.to.y), right: Math.max(corners.from.x, corners.to.x), bottom: Math.max(corners.from.y, corners.to.y) };
  const surface = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      const at = shareOf(event);
      setCorners({ from: at, to: at });
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => { if (corners) setCorners({ ...corners, to: shareOf(event) }); },
    onPointerUp: () => {
      setCorners(null);
      if (box && box.right - box.left >= LEAST && box.bottom - box.top >= LEAST) onBox(box);
    },
    onPointerCancel: () => setCorners(null),
  };
  return { box, surface };
}
