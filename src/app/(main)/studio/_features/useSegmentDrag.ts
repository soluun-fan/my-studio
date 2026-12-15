"use client";

import { useRef, useState } from "react";
import type { PiecePlacement, Point } from "@/types/pattern";
import { toPieceFrame } from "./toPieceFrame";

/** Travel under this many pixels is a click (pick the edge), not a drag. */
const CLICK_PX = 3;
const snap = (value: number) => Math.round(value * 10) / 10;

/**
 * Dragging an outline edge (CLO's Edit Pattern on a segment): `onTravel` gets how far (cm, the piece's own frame, to a
 * millimetre) the pointer has gone since the press (`onGrab`), so both end points can move by it; a press that hardly moves is `onClick`.
 */
type SegmentDragActions = { onGrab: () => void; onTravel: (travel: Point) => void; onClick: () => void };

export function useSegmentDrag(scale: number, { onGrab, onTravel, onClick }: SegmentDragActions, placement?: PiecePlacement) {
  const [isDragging, setIsDragging] = useState(false);
  const start = useRef({ x: 0, y: 0, moved: false });
  return {
    isDragging,
    handlers: {
      onPointerDown: (event: React.PointerEvent<SVGGElement>) => {
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = { x: event.clientX, y: event.clientY, moved: false };
        onGrab();
      },
      onPointerMove: (event: React.PointerEvent<SVGGElement>) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        const px = { x: event.clientX - start.current.x, y: event.clientY - start.current.y };
        if (!start.current.moved && Math.hypot(px.x, px.y) < CLICK_PX) return;
        start.current.moved = true;
        setIsDragging(true);
        const travel = toPieceFrame({ x: px.x / scale, y: px.y / scale }, placement);
        onTravel({ x: snap(travel.x), y: snap(travel.y) });
      },
      onPointerUp: (event: React.PointerEvent<SVGGElement>) => {
        event.currentTarget.releasePointerCapture(event.pointerId);
        setIsDragging(false);
        if (!start.current.moved) onClick();
      },
      onKeyDown: (event: React.KeyboardEvent<SVGGElement>) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onClick();
      },
    },
  };
}
