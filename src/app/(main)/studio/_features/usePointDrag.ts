"use client";

import { useRef, useState } from "react";
import type { PiecePlacement, Point } from "@/types/pattern";
import { hasDragStarted } from "./hasDragStarted";
import { isButtonLetGo } from "./isButtonLetGo";
import { isEditingPress } from "./isEditingPress";
import { toPieceFrame } from "./toPieceFrame";
import { useStudioSettings } from "./useStudioSettings";

/** Points move in millimetres (offsets kept in cm to one decimal); arrow keys step half a centimetre. */
const KEY_STEP = 0.5;
/** Offsets kept to a millimetre; with snapping on (Settings), to half a centimetre. */
const snapTo = (step: number) => (value: number) => Math.round(value / step) * step;
const ARROWS: Record<string, Point> = { ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 } };

/**
 * Dragging an outline point: the pointer's travel (px ÷ `scale` px per cm) is added to the offset the point had when it was
 * grabbed, so it follows the pointer while the redrawn piece moves about. Double-click or Delete puts the point back where the
 * draft has it (`onMove(null)`). Only a main-button press grabs it, and it moves only once the pointer has travelled a few
 * pixels, so a click never shifts it.
 */
export function usePointDrag(offset: Point, scale: number, onMove: (next: Point | null) => void, placement?: PiecePlacement) {
  const [isDragging, setIsDragging] = useState(false);
  const start = useRef({ x: 0, y: 0, offset, isMoving: false });
  const snap = snapTo(useStudioSettings().snap ? KEY_STEP : 0.1);
  const move = (next: Point) => onMove({ x: Math.round(snap(next.x) * 10) / 10, y: Math.round(snap(next.y) * 10) / 10 });

  return {
    isDragging,
    handlers: {
      onPointerDown: (event: React.PointerEvent<SVGGElement>) => {
        event.stopPropagation();
        if (!isEditingPress(event)) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = { x: event.clientX, y: event.clientY, offset, isMoving: false };
      },
      onPointerMove: (event: React.PointerEvent<SVGGElement>) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        if (isButtonLetGo(event)) { event.currentTarget.releasePointerCapture(event.pointerId); setIsDragging(false); return; }
        const { x, y, offset: from } = start.current;
        if (!start.current.isMoving && !hasDragStarted(event.clientX - x, event.clientY - y)) return;
        if (!start.current.isMoving) { start.current.isMoving = true; setIsDragging(true); }
        // On a piece turned or flipped on the sheet, the travel is turned back into the piece's own frame.
        const travel = toPieceFrame({ x: (event.clientX - x) / scale, y: (event.clientY - y) / scale }, placement);
        move({ x: from.x + travel.x, y: from.y + travel.y });
      },
      onPointerUp: (event: React.PointerEvent<SVGGElement>) => {
        event.currentTarget.releasePointerCapture(event.pointerId);
        setIsDragging(false);
      },
      onLostPointerCapture: () => setIsDragging(false),
      onDoubleClick: () => onMove(null),
      onKeyDown: (event: React.KeyboardEvent<SVGGElement>) => {
        if (event.key === "Delete" || event.key === "Backspace") { event.preventDefault(); onMove(null); return; }
        const arrow = ARROWS[event.key];
        if (!arrow) return;
        event.preventDefault();
        move({ x: offset.x + arrow.x * KEY_STEP, y: offset.y + arrow.y * KEY_STEP });
      },
    },
  };
}
