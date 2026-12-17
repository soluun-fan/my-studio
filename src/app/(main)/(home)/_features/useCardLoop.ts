"use client";

import { useEffect, useRef, useState } from "react";
import { startCardLoop } from "./startCardLoop";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/** The endless row of cards (`startCardLoop`) for React: give `ref` to the strip; `step` is for the arrows. It does not drift for anyone who asked for less motion. */
export function useCardLoop(count: number) {
  const isStill = usePrefersReducedMotion();
  const [strip, setStrip] = useState<HTMLElement | null>(null);
  const loop = useRef<ReturnType<typeof startCardLoop> | null>(null);
  useEffect(() => {
    if (!strip) return;
    const running = startCardLoop(strip, { count, isDrifting: !isStill });
    loop.current = running;
    return () => running.stop();
  }, [strip, count, isStill]);
  return { ref: setStrip, step: (direction: 1 | -1) => loop.current?.step(direction) };
}
