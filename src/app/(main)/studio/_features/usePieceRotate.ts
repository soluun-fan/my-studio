"use client";

import { useRef } from "react";
import { isButtonLetGo } from "./isButtonLetGo";
import { isEditingPress } from "./isEditingPress";
import type { PiecePlacement, Point } from "@/types/pattern";

/** With Shift held the piece turns in steps of this many degrees, as in CLO. */
const SNAP_DEGREES = 15;
const STILL: PiecePlacement = { x: 0, y: 0, rotation: 0, flip: false };

/** Where the pointer is on the sheet (cm), in the svg's own units. */
function sheetPoint(event: React.PointerEvent<SVGElement>): Point | null {
  const svg = event.currentTarget.ownerSVGElement;
  const matrix = svg?.getScreenCTM()?.inverse();
  if (!svg || !matrix) return null;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix);
  return { x: point.x, y: point.y };
}

const angleAt = (point: Point, centre: Point) => (Math.atan2(point.y - centre.y, point.x - centre.x) * 180) / Math.PI;

/** Turning a piece by its handle about its (moved) centre; Shift snaps to 15°. One turn is one undo step. */
export function usePieceRotate(placement: PiecePlacement | undefined, centre: Point, onPlace: (next: PiecePlacement) => void) {
  const start = useRef({ angle: 0, from: STILL });
  return {
    onPointerDown: (event: React.PointerEvent<SVGGElement>) => {
      event.stopPropagation();
      const point = sheetPoint(event);
      if (!point || !isEditingPress(event)) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      start.current = { angle: angleAt(point, centre), from: placement ?? STILL };
    },
    onPointerMove: (event: React.PointerEvent<SVGGElement>) => {
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
      if (isButtonLetGo(event)) return event.currentTarget.releasePointerCapture(event.pointerId);
      const point = sheetPoint(event);
      if (!point) return;
      const turned = start.current.from.rotation + angleAt(point, centre) - start.current.angle;
      const rotation = event.shiftKey ? Math.round(turned / SNAP_DEGREES) * SNAP_DEGREES : Math.round(turned * 10) / 10;
      onPlace({ ...start.current.from, rotation: ((rotation % 360) + 540) % 360 - 180 });
    },
    onPointerUp: (event: React.PointerEvent<SVGGElement>) => event.currentTarget.releasePointerCapture(event.pointerId),
  };
}
