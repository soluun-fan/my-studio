"use client";

import { useCallback, useEffect, useState } from "react";
import type { WorkspaceBounds, WorkspaceSheet, WorkspaceTool } from "@/types/dressWorkspace";

/** CSS px per mm: the sheet is drawn at true size, so zoom 1 = 100 % = real scale on a calibrated screen. */
const PX_PER_MM = 96 / 25.4;
const PADDING_PX = 32;
const MIN_ZOOM = 0.05;
const MAX_ZOOM = 8;

type View = { zoom: number; x: number; y: number };
const clamp = (zoom: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));

/** Pan and zoom for the 2D window: wheel zooms around the cursor, drag pans (pan tool, middle button or Space). */
export function useViewport(sheet: WorkspaceSheet, tool: WorkspaceTool) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [view, setView] = useState<View>({ zoom: 0.2, x: PADDING_PX, y: PADDING_PX });
  const [drag, setDrag] = useState<{ startX: number; startY: number; viewX: number; viewY: number } | null>(null);
  const [isSpaceHeld, setIsSpaceHeld] = useState(false);

  const frame = useCallback(
    (bounds: WorkspaceBounds) => {
      if (!container) return;
      const width = bounds.width * PX_PER_MM;
      const height = bounds.height * PX_PER_MM;
      const zoom = clamp(Math.min((container.clientWidth - 2 * PADDING_PX) / width, (container.clientHeight - 2 * PADDING_PX) / height));
      setView({
        zoom,
        x: (container.clientWidth - width * zoom) / 2 - bounds.x * PX_PER_MM * zoom,
        y: (container.clientHeight - height * zoom) / 2 - bounds.y * PX_PER_MM * zoom,
      });
    },
    [container],
  );

  const fit = useCallback(() => frame({ x: 0, y: 0, width: sheet.width_mm, height: sheet.height_mm }), [frame, sheet.width_mm, sheet.height_mm]);

  const zoomAt = useCallback(
    (factor: number, at?: { x: number; y: number }) => {
      if (!container) return;
      const point = at ?? { x: container.clientWidth / 2, y: container.clientHeight / 2 };
      setView((current) => {
        const zoom = clamp(current.zoom * factor);
        const ratio = zoom / current.zoom;
        return { zoom, x: point.x - (point.x - current.x) * ratio, y: point.y - (point.y - current.y) * ratio };
      });
    },
    [container],
  );

  useEffect(() => {
    if (!container) return;
    const observer = new ResizeObserver(() => fit());
    observer.observe(container);
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = container.getBoundingClientRect();
      zoomAt(Math.exp(-event.deltaY * 0.0015), { x: event.clientX - rect.left, y: event.clientY - rect.top });
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.code === "Space" && !(event.target as Element).closest("button, input, a")) setIsSpaceHeld(event.type === "keydown");
    };
    container.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    return () => {
      observer.disconnect();
      container.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
    };
  }, [container, fit, zoomAt]);

  const onPointerDown = (event: React.PointerEvent) => {
    const onBackground = !(event.target as Element).closest("[data-piece-id]");
    if (!(tool === "pan" || event.button === 1 || isSpaceHeld || (onBackground && event.button === 0))) return;
    setDrag({ startX: event.clientX, startY: event.clientY, viewX: view.x, viewY: view.y });
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent) => {
    if (!drag) return;
    setView((current) => ({ ...current, x: drag.viewX + event.clientX - drag.startX, y: drag.viewY + event.clientY - drag.startY }));
  };
  const onPointerUp = () => setDrag(null);

  return {
    setContainer,
    view,
    fit,
    frame,
    zoomIn: () => zoomAt(1.25),
    zoomOut: () => zoomAt(0.8),
    actualSize: () => zoomAt(1 / view.zoom),
    isPanning: drag !== null || isSpaceHeld,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
