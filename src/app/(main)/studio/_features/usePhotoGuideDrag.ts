"use client";

import { useState, type PointerEvent } from "react";
import { alongArm } from "@/lib/photo/alongArm";
import type { PhotoGuides } from "@/types/photo";

type Handle = "hem" | "sleeve";
export type GuideDrop = { hemY: number } | { sleeveAt: number };

/**
 * Dragging the hem line and the sleeve end on the photo (review card 3). The lines follow the pointer while it is pressed; the
 * length is applied once, when it is let go (`onDrop`), so one drag is one undo step and one drape.
 */
export function usePhotoGuideDrag(guides: PhotoGuides, onDrop: (drop: GuideDrop) => void) {
  const [placed, setPlaced] = useState({ hemY: guides.hemY, sleeveAt: guides.sleeveAt });
  const [held, setHeld] = useState<Handle | null>(null);

  const moveTo = (event: PointerEvent<HTMLElement>, handle: Handle) => {
    const box = event.currentTarget.getBoundingClientRect();
    const point = { x: (event.clientX - box.left) / box.width, y: Math.min(1, Math.max(0, (event.clientY - box.top) / box.height)) };
    const next = handle === "hem" ? { ...placed, hemY: point.y } : { ...placed, sleeveAt: alongArm(guides.arm, point, box.width / box.height) };
    setPlaced(next);
    return next;
  };

  const press = (handle: Handle) => (event: PointerEvent<HTMLElement>) => {
    event.stopPropagation();
    event.currentTarget.parentElement?.setPointerCapture(event.pointerId);
    setHeld(handle);
  };
  const move = (event: PointerEvent<HTMLElement>) => { if (held) moveTo(event, held); };
  const release = (event: PointerEvent<HTMLElement>) => {
    if (!held) return;
    const next = moveTo(event, held);
    setHeld(null);
    if (held === "hem" && next.hemY !== null) onDrop({ hemY: next.hemY });
    if (held === "sleeve" && next.sleeveAt !== null) onDrop({ sleeveAt: next.sleeveAt });
  };
  return { placed, held, press, surface: { onPointerMove: move, onPointerUp: release, onPointerCancel: () => setHeld(null) } };
}
