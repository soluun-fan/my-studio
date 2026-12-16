"use client";

import { useRef } from "react";
import type { PiecePlacement } from "@/types/pattern";

/** The pointer must travel this far (px) before a press on a piece becomes a move, so a click still just selects it. */
const DEAD_PX = 3;
const STILL: PiecePlacement = { x: 0, y: 0, rotation: 0, flip: false };
const snap = (value: number) => Math.round(value * 10) / 10;

/**
 * Moving a piece on the 2D sheet with the transform tool (CLO's Transform Pattern): press selects it, dragging moves it in
 * millimetre steps (px ÷ `scale` px per cm). One drag is one undo step.
 */
export function usePieceDrag(placement: PiecePlacement | undefined, scale: number, onSelect: (isAdding: boolean) => void, onPlace: (next: PiecePlacement) => void) {
  const start = useRef({ x: 0, y: 0, from: STILL, isMoving: false });
  return {
    onPointerDown: (event: React.PointerEvent<SVGGElement>) => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      start.current = { x: event.clientX, y: event.clientY, from: placement ?? STILL, isMoving: false };
      onSelect(event.shiftKey);
    },
    onPointerMove: (event: React.PointerEvent<SVGGElement>) => {
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
      const { x, y, from } = start.current;
      const dx = event.clientX - x, dy = event.clientY - y;
      if (!start.current.isMoving && Math.hypot(dx, dy) < DEAD_PX) return;
      start.current.isMoving = true;
      onPlace({ ...from, x: snap(from.x + dx / scale), y: snap(from.y + dy / scale) });
    },
    onPointerUp: (event: React.PointerEvent<SVGGElement>) => event.currentTarget.releasePointerCapture(event.pointerId),
  };
}
