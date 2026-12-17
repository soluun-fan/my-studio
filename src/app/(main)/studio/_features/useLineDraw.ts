"use client";

import { useEffect, useState } from "react";
import { drawnPath } from "@/lib/pattern/drawnPath";
import type { DrawnPoint } from "@/lib/pattern/drawnOutline";
import type { ClothPieceId } from "@/types/freePiece";
import type { InternalLine } from "@/types/internalLines";
import type { OutlineSegment, Point } from "@/types/pattern";

type Drawn = { start: Point; path: OutlineSegment[]; isClosed: boolean };

/** Pixels on screen: a click this near the first point closes the shape, this near the last one ends the line. */
const CLOSE_PX = 8;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Drawing an internal line or shape inside a piece (B4, CLO's internal polygon / line). The first click picks the piece; each
 * click inside it adds a point (Ctrl / Cmd + click: a curve point). Clicking the first point closes a shape; clicking the last
 * one again (a double-click) or Enter ends an open line; Backspace takes the last point back, Escape drops it. Points are cm in
 * the piece's own frame. The drawn line is picked (`select`); Delete removes the picked one.
 */
type Picked = { selected: InternalLine["id"] | null; select: (id: InternalLine["id"] | null) => void };

export function useLineDraw(isActive: boolean, scale: number, onDone: (piece: ClothPieceId, line: Drawn) => InternalLine["id"], onDelete: (id: InternalLine["id"]) => void, { selected, select }: Picked) {
  const [piece, setPiece] = useState<ClothPieceId | null>(null);
  const [points, setPoints] = useState<DrawnPoint[]>([]);
  const [pointer, setPointer] = useState<Point | null>(null);
  const [wasActive, setWasActive] = useState(isActive);
  // Leaving the tool drops what was half drawn (state reset during render, as React advises).
  if (wasActive !== isActive) {
    setWasActive(isActive);
    setPiece(null); setPoints([]); setPointer(null);
  }
  const finish = (all: DrawnPoint[], isClosed: boolean) => {
    if (piece && all.length >= (isClosed ? 3 : 2)) select(onDone(piece, { ...drawnPath(all, isClosed), isClosed }));
    setPiece(null); setPoints([]);
  };

  useEffect(() => {
    if (!isActive || (!points.length && !selected)) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
      if (points.length && event.key === "Enter") { event.preventDefault(); finish(points, false); }
      else if (points.length && event.key === "Escape") { setPiece(null); setPoints([]); }
      else if (points.length && event.key === "Backspace") { event.preventDefault(); setPoints(points.slice(0, -1)); }
      else if (!points.length && selected && (event.key === "Delete" || event.key === "Backspace")) {
        event.preventDefault(); onDelete(selected); select(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const reach = CLOSE_PX / scale;
  return {
    piece, points, pointer,
    /** A click inside `on` at `at` (cm, that piece's frame). */
    click: (on: ClothPieceId, at: Point, isCurve: boolean) => {
      if (piece && on !== piece) return;
      const first = points[0], last = points.at(-1);
      if (points.length >= 3 && first && distance(first.at, at) < reach) return finish(points, true);
      if (points.length >= 2 && last && distance(last.at, at) < reach) return finish(points, false);
      select(null);
      setPiece(on);
      setPoints([...points, { at, isCurve }]);
    },
    move: (on: ClothPieceId, at: Point) => setPointer(!piece || on === piece ? at : null),
  };
}
