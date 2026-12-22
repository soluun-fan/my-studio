"use client";

import { useRef, useState } from "react";
import type { PiecePlacement } from "@/types/pattern";
import { hasDragStarted } from "./hasDragStarted";
import { isButtonLetGo } from "./isButtonLetGo";
import { isEditingPress } from "./isEditingPress";
import { toPieceFrame } from "./toPieceFrame";

/** Values move in half centimetres, as a tape is read. */
const STEP = 0.5;

/**
 * Dragging a hem handle: the pointer's travel down the canvas (px ÷ `scale` px per cm) is added to the value it started
 * from, so the handle follows the pointer even while the redrawn pattern moves the piece about. Arrow keys step 1 cm.
 */
export function useHemDrag(value: number, min: number, max: number, scale: number, onChange: (next: number) => void, placement?: PiecePlacement) {
  const [isDragging, setIsDragging] = useState(false);
  const start = useRef({ x: 0, y: 0, value, isMoving: false });
  const set = (next: number) => onChange(Math.min(max, Math.max(min, Math.round(next / STEP) * STEP)));

  return {
    isDragging,
    handlers: {
      onPointerDown: (event: React.PointerEvent<SVGGElement>) => {
        event.stopPropagation();
        if (!isEditingPress(event)) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = { x: event.clientX, y: event.clientY, value, isMoving: false };
      },
      onPointerMove: (event: React.PointerEvent<SVGGElement>) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        if (isButtonLetGo(event)) { event.currentTarget.releasePointerCapture(event.pointerId); setIsDragging(false); return; }
        if (!start.current.isMoving && !hasDragStarted(event.clientX - start.current.x, event.clientY - start.current.y)) return;
        if (!start.current.isMoving) { start.current.isMoving = true; setIsDragging(true); }
        // Down the piece, which may be turned or flipped on the sheet.
        const travel = toPieceFrame({ x: (event.clientX - start.current.x) / scale, y: (event.clientY - start.current.y) / scale }, placement);
        set(start.current.value + travel.y);
      },
      onPointerUp: (event: React.PointerEvent<SVGGElement>) => {
        event.currentTarget.releasePointerCapture(event.pointerId);
        setIsDragging(false);
      },
      onKeyDown: (event: React.KeyboardEvent<SVGGElement>) => {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        set(value + (event.key === "ArrowDown" ? 1 : -1));
      },
    },
  };
}
