"use client";

import { useState } from "react";

/** A side panel's width, changed by dragging its edge handle. `side` says which way dragging right moves. */
export function usePanelWidth(initial: number, side: "left" | "right", min = 200, max = 460) {
  const [width, setWidth] = useState(initial);

  const startResize = (event: React.PointerEvent) => {
    const startX = event.clientX;
    const startWidth = width;
    const onMove = (move: PointerEvent) => {
      const delta = (move.clientX - startX) * (side === "left" ? 1 : -1);
      setWidth(Math.min(max, Math.max(min, startWidth + delta)));
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  return { width, startResize };
}
