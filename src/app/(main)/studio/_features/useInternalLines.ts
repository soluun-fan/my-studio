"use client";
import { useState } from "react";
import type { MouseEvent } from "react";
import type { InternalLine } from "@/types/patternTools";
import type { PatternPiece, Point } from "@/types/pattern";
import { pointInPolygon } from "@/lib/dress/geometry/pointInPolygon";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
/** Convert through the SVG transform (including zoom and scrolling), then keep local centimetres. */
export function useInternalLines(lines: InternalLine[], onChange: (lines: InternalLine[]) => void) {
  const [pending, setPending] = useState<{ pieceId: string; point: Point } | null>(null);
  const click = (event: MouseEvent<SVGPathElement>, piece: PatternPiece) => {
    event.stopPropagation();
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    if (!pointInPolygon(point, flattenOutline(piece.start, piece.outline).points)) return;
    if (pending?.pieceId !== piece.id) { setPending({ pieceId: piece.id, point: { x: point.x, y: point.y } }); return; }
    if (Math.hypot(point.x - pending.point.x, point.y - pending.point.y) > 0.1) {
      onChange([...lines, { id: crypto.randomUUID(), pieceId: piece.id, from: pending.point, to: { x: point.x, y: point.y } }]);
    }
    setPending(null);
  };
  return { pending, click, remove: (id: string) => onChange(lines.filter((line) => line.id !== id)) };
}
