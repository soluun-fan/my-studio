"use client";

import { type PointerEvent as ReactPointerEvent, useEffect, useState } from "react";
import { type GraphicGrip, graphicDragged } from "@/lib/graphics/graphicDragged";
import type { Point } from "@/types/pattern";
import type { GraphicStudio, PieceGraphic, PieceGraphicChange } from "@/types/pieceGraphic";

type Drag = { id: PieceGraphic["id"]; grip: GraphicGrip; from: Point; frame: SVGGraphicsElement; change: PieceGraphicChange };

/** A pointer's place in a piece's frame (cm), through that frame's group on the sheet. */
const localOf = (frame: SVGGraphicsElement, event: { clientX: number; clientY: number }): Point | null => {
  const matrix = frame.getScreenCTM();
  return matrix ? new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()) : null;
};

/**
 * Dragging graphics on the 2D sheet (F4): the picture moves it, its corner scales it, its handle turns it (Shift: 15° steps). The
 * graphic follows the pointer and the design takes the result once, on release: one undo step. Delete removes the picked one,
 * Escape lets it go.
 */
export function useGraphicDrag(studio: GraphicStudio | null) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const selected = studio?.selected ?? null;
  useEffect(() => {
    if (!studio || !selected) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable]")) return;
      if (event.key === "Delete" || event.key === "Backspace") { event.preventDefault(); studio.remove(selected); }
      if (event.key === "Escape") studio.select(null);
    };
    // A press anywhere but on a graphic or its panel lets the picked one go.
    const onPress = (event: PointerEvent) => { if (!(event.target instanceof Element && event.target.closest("[data-graphics], [data-graphic-panel]"))) studio.select(null); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPress);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", onPress); };
  }, [studio, selected]);

  const start = (graphic: PieceGraphic, grip: GraphicGrip) => (event: ReactPointerEvent<SVGElement>) => {
    // The piece's frame: the group that places the piece on the sheet.
    const frame = event.currentTarget.closest<SVGGElement>("[data-frame]");
    if (!studio || !frame || event.button !== 0) return;
    const from = localOf(frame, event);
    if (!from) return;
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    studio.select(graphic.id);
    setDrag({ id: graphic.id, grip, from, frame, change: {} });
  };
  const move = (graphic: PieceGraphic) => (event: ReactPointerEvent<SVGElement>) => {
    if (!drag || drag.id !== graphic.id) return;
    const to = localOf(drag.frame, event);
    if (to) setDrag({ ...drag, change: graphicDragged(graphic, drag.grip, drag.from, to, event.shiftKey) });
  };
  const end = () => {
    if (drag && studio && Object.keys(drag.change).length) studio.change(drag.id, drag.change);
    setDrag(null);
  };
  /** The graphic as drawn now: with the drag so far. */
  const shown = (graphic: PieceGraphic): PieceGraphic => (drag?.id === graphic.id ? { ...graphic, ...drag.change } : graphic);
  return { start, move, end, shown, isDragging: drag !== null };
}
