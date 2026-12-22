"use client";

import { useEffect, useState } from "react";

/** Where the selection bar sits over its window (px from the window's top left): above the piece, centred on it. */
export type PieceAnchor = { left: number; top: number; isBelow: boolean };

/** Room (px) kept between the bar and the piece, and the bar's height, to decide whether it fits above. */
const GAP_PX = 10, BAR_PX = 44, HALF_BAR_PX = 200;

const same = (a: PieceAnchor | null, b: PieceAnchor | null) => a?.left === b?.left && a?.top === b?.top && a?.isBelow === b?.isBelow;

/**
 * Follows the picked piece on the 2D sheet (`[data-piece]` inside `frame`) through zoom, scroll and drags, once a frame: the bar
 * floats just above it, or below it when the piece's top is out of view. Null with no piece or none drawn.
 */
export function usePieceAnchor(frame: HTMLElement | null, piece: string | null): PieceAnchor | null {
  const [anchor, setAnchor] = useState<PieceAnchor | null>(null);
  useEffect(() => {
    if (!frame || !piece) {
      const timer = window.setTimeout(() => setAnchor(null));
      return () => window.clearTimeout(timer);
    }
    let frameId = 0, last: PieceAnchor | null = null;
    const measure = () => {
      const drawn = frame.querySelector(`[data-piece="${CSS.escape(piece)}"]`);
      const box = drawn?.getBoundingClientRect(), outer = frame.getBoundingClientRect();
      const next = box && box.width > 0 ? anchorOf(box, outer) : null;
      if (!same(next, last)) { last = next; setAnchor(next); }
      frameId = window.requestAnimationFrame(measure);
    };
    frameId = window.requestAnimationFrame(measure);
    return () => window.cancelAnimationFrame(frameId);
  }, [frame, piece]);
  return anchor;
}

function anchorOf(box: DOMRect, outer: DOMRect): PieceAnchor {
  const left = Math.round(Math.min(Math.max(box.left + box.width / 2 - outer.left, HALF_BAR_PX), outer.width - HALF_BAR_PX));
  const above = box.top - outer.top - GAP_PX - BAR_PX;
  if (above >= 56) return { left, top: Math.round(above), isBelow: false };
  const below = box.bottom - outer.top + GAP_PX;
  return { left, top: Math.round(Math.min(Math.max(below, 56), outer.height - BAR_PX - 8)), isBelow: true };
}
