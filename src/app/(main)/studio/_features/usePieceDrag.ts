"use client";

import { useRef } from "react";
import type { PiecePlacement } from "@/types/pattern";
import { hasDragStarted } from "./hasDragStarted";
import { isButtonLetGo } from "./isButtonLetGo";
import { isEditingPress } from "./isEditingPress";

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
      if (!isEditingPress(event)) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      start.current = { x: event.clientX, y: event.clientY, from: placement ?? STILL, isMoving: false };
      onSelect(event.shiftKey);
    },
    onPointerMove: (event: React.PointerEvent<SVGGElement>) => {
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
      if (isButtonLetGo(event)) return event.currentTarget.releasePointerCapture(event.pointerId);
      const { x, y, from } = start.current;
      const dx = event.clientX - x, dy = event.clientY - y;
      // A click only selects: the piece moves once the pointer has travelled a few pixels.
      if (!start.current.isMoving && !hasDragStarted(dx, dy)) return;
      start.current.isMoving = true;
      onPlace({ ...from, x: snap(from.x + dx / scale), y: snap(from.y + dy / scale) });
    },
    onPointerUp: (event: React.PointerEvent<SVGGElement>) => event.currentTarget.releasePointerCapture(event.pointerId),
  };
}
