"use client";

import { useRef, useState } from "react";
import type { ClothPieceId } from "@/types/freePiece";
import type { Point } from "@/types/pattern";

/** Pixels a press must move before it is a drag (a box or lasso) rather than a click on the empty sheet. */
const DEAD_PX = 4;

type Drag = { mode: "box" | "lasso"; isAdding: boolean; screen: Point[]; sheet: Point[] };

const sheetPoint = (event: React.PointerEvent<SVGElement>): Point => {
  const svg = event.currentTarget.ownerSVGElement, ctm = svg?.getScreenCTM();
  if (!svg || !ctm) return { x: 0, y: 0 };
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse());
  return { x: point.x, y: point.y };
};
/** Is the point inside the closed polygon (ray crossing). */
const isInside = ({ x, y }: Point, polygon: Point[]) => polygon.reduce((inside, a, k) => {
  const b = polygon[(k + 1) % polygon.length];
  return (a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x ? !inside : inside;
}, false);

/** The pieces drawn on the sheet (`data-piece`) that a box touches, or whose middle a lasso goes round, in screen space. */
const piecesIn = (svg: SVGSVGElement, drag: Drag): ClothPieceId[] => {
  const [first, last] = [drag.screen[0], drag.screen.at(-1) ?? drag.screen[0]];
  const box = { left: Math.min(first.x, last.x), right: Math.max(first.x, last.x), top: Math.min(first.y, last.y), bottom: Math.max(first.y, last.y) };
  return [...svg.querySelectorAll<SVGElement>("[data-piece]")].filter((element) => {
    const rect = element.getBoundingClientRect();
    if (drag.mode === "lasso") return isInside({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, drag.screen);
    return rect.left < box.right && rect.right > box.left && rect.top < box.bottom && rect.bottom > box.top;
  }).map((element) => element.dataset.piece as ClothPieceId);
};

/**
 * Selecting on the empty 2D sheet (CLO's marquee and lasso, plan A8): drag a box to select the pieces it touches, or with Alt
 * draw a lasso round pieces; Shift adds them to the selection. A click on the empty sheet clears the selection.
 */
export function useMarquee(onPick: (pieces: ClothPieceId[], isAdding: boolean) => void) {
  const [drag, setDrag] = useState<Drag | null>(null);
  // The drag as the pointer left it: fast moves arrive between renders, so handlers read this, never the rendered state.
  const latest = useRef<Drag | null>(null);
  const keep = (next: Drag | null) => { latest.current = next; setDrag(next); };
  const handlers = {
    onPointerDown: (event: React.PointerEvent<SVGRectElement>) => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      const at = { x: event.clientX, y: event.clientY };
      keep({ mode: event.altKey ? "lasso" : "box", isAdding: event.shiftKey, screen: [at], sheet: [sheetPoint(event)] });
    },
    onPointerMove: (event: React.PointerEvent<SVGRectElement>) => {
      const now = latest.current;
      if (!now) return;
      const at = { x: event.clientX, y: event.clientY }, onSheet = sheetPoint(event);
      if (now.mode === "box") keep({ ...now, screen: [now.screen[0], at], sheet: [now.sheet[0], onSheet] });
      else keep({ ...now, screen: [...now.screen, at], sheet: [...now.sheet, onSheet] });
    },
    onPointerUp: (event: React.PointerEvent<SVGRectElement>) => {
      const now = latest.current;
      if (!now) return;
      keep(null);
      const svg = event.currentTarget.ownerSVGElement;
      const isClick = now.screen.every((point) => Math.hypot(point.x - now.screen[0].x, point.y - now.screen[0].y) < DEAD_PX);
      if (isClick || !svg) return void (!now.isAdding && onPick([], false));
      onPick(piecesIn(svg, now), now.isAdding);
    },
    onPointerCancel: () => keep(null),
  };
  return { handlers, shape: drag && drag.screen.length > 1 ? { mode: drag.mode, points: drag.sheet } : null };
}
