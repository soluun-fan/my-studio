"use client";

import { useEffect, useState } from "react";
import { boxOutline } from "@/lib/pattern/boxOutline";
import { drawnOutline } from "@/lib/pattern/drawnOutline";
import type { DrawnPoint } from "@/lib/pattern/drawnOutline";
import type { OutlineSegment, Point } from "@/types/pattern";
import { sheetPointOf } from "./sheetPointOf";

export type DrawTool = "polygon" | "rectangle" | "ellipse";
type Shape = { start: Point; outline: OutlineSegment[] };

/** Pixels on screen: a click this near the first (or last) point closes the polygon; a drag shorter than this is a click. */
const CLOSE_PX = 8, CLICK_PX = 4;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Drawing a new piece on the 2D sheet (CLO's polygon, rectangle and ellipse tools). Polygon: each click a corner, Ctrl / Cmd +
 * click a curve point; clicking the first point, the last one again (so a double-click) or Enter closes it; Backspace takes the
 * last point back, Escape drops it all. Rectangle and ellipse: drag the box; a plain click asks for an exact size there
 * (`sizeAt`). `onDone` gets the closed outline in sheet cm.
 */
export function useShapeDraw(tool: DrawTool | null, scale: number, onDone: (shape: Shape) => void) {
  const [points, setPoints] = useState<DrawnPoint[]>([]);
  const [box, setBox] = useState<{ from: Point; to: Point } | null>(null);
  const [pointer, setPointer] = useState<Point | null>(null);
  const [sizeAt, setSizeAt] = useState<Point | null>(null);
  const [drawnWith, setDrawnWith] = useState(tool);
  // Changing tool drops what was half drawn (state reset during render, as React advises, not in an effect).
  if (drawnWith !== tool) {
    setDrawnWith(tool);
    setPoints([]); setBox(null); setSizeAt(null);
  }
  const close = (all: DrawnPoint[]) => {
    if (all.length >= 3) onDone(drawnOutline(all));
    setPoints([]);
  };

  useEffect(() => {
    if (tool !== "polygon" || points.length === 0) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === "Enter") { event.preventDefault(); close(points); }
      else if (event.key === "Escape") setPoints([]);
      else if (event.key === "Backspace") { event.preventDefault(); setPoints(points.slice(0, -1)); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const reach = CLOSE_PX / scale;
  return {
    points, box, pointer, sizeAt,
    closeSize: () => setSizeAt(null),
    placeSized: (width: number, height: number) => {
      if (sizeAt && tool && tool !== "polygon") onDone(boxOutline(tool, sizeAt, width, height));
      setSizeAt(null);
    },
    handlers: {
      onPointerDown: (event: React.PointerEvent<SVGRectElement>) => {
        const svg = event.currentTarget.ownerSVGElement;
        if (!svg || !tool || event.button !== 0) return;
        event.stopPropagation();
        const at = sheetPointOf(svg, event.clientX, event.clientY);
        if (tool !== "polygon") {
          event.currentTarget.setPointerCapture(event.pointerId);
          setBox({ from: at, to: at });
          return;
        }
        const first = points[0], last = points.at(-1);
        if (points.length >= 3 && first && distance(first.at, at) < reach) return close(points);
        if (points.length >= 3 && last && distance(last.at, at) < reach) return close(points);
        setPoints([...points, { at, isCurve: event.ctrlKey || event.metaKey }]);
      },
      onPointerMove: (event: React.PointerEvent<SVGRectElement>) => {
        const svg = event.currentTarget.ownerSVGElement;
        if (!svg) return;
        const at = sheetPointOf(svg, event.clientX, event.clientY);
        setPointer(at);
        if (box) setBox({ ...box, to: at });
      },
      onPointerUp: (event: React.PointerEvent<SVGRectElement>) => {
        if (!box || !tool || tool === "polygon") return;
        event.currentTarget.releasePointerCapture(event.pointerId);
        const [width, height] = [Math.abs(box.to.x - box.from.x), Math.abs(box.to.y - box.from.y)];
        setBox(null);
        if (Math.max(width, height) * scale < CLICK_PX) return setSizeAt(box.from);
        const corner = { x: Math.min(box.from.x, box.to.x), y: Math.min(box.from.y, box.to.y) };
        if (width > 0.5 && height > 0.5) onDone(boxOutline(tool, corner, width, height));
      },
      onPointerLeave: () => setPointer(null),
    },
  };
}
