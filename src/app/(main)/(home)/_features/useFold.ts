"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";

/** 0 = one quarter (both folds closed), 1 = half (centre fold open), 2 = whole cloth (shoulder fold open too). */
const FOLD_OPEN = 2;
const DRAG_PX_PER_STEP = 220;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Fold progress for the hero cloth: plays the unfolding once on load (skipped with reduced motion), then follows the
 * visitor's drag, slider or buttons. Dragging right or up unfolds; letting go settles on the nearest whole state.
 */
export function useFold() {
  const [progress, setProgress] = useState(0);
  const frame = useRef(0);
  const current = useRef(0);
  const drag = useRef<{ x: number; y: number; from: number } | null>(null);

  const show = (value: number) => {
    current.current = value;
    setProgress(value);
  };

  const animateTo = (target: number, duration = 1400) => {
    cancelAnimationFrame(frame.current);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = current.current;
    const total = reduce ? 0 : duration * Math.max(0.35, Math.abs(target - from) / FOLD_OPEN);
    const start = performance.now();
    const step = (now: number) => {
      const t = total ? Math.min(1, (now - start) / total) : 1;
      show(from + (target - from) * easeInOut(t));
      if (t < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => animateTo(FOLD_OPEN, 2600), 350);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame.current);
    };
    // Plays once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (value: number) => {
    cancelAnimationFrame(frame.current);
    show(Math.max(0, Math.min(FOLD_OPEN, value)));
  };

  const dragHandlers = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      cancelAnimationFrame(frame.current);
      drag.current = { x: event.clientX, y: event.clientY, from: current.current };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (!drag.current) return;
      const moved = event.clientX - drag.current.x - (event.clientY - drag.current.y);
      set(drag.current.from + moved / DRAG_PX_PER_STEP);
    },
    onPointerUp: () => {
      if (!drag.current) return;
      drag.current = null;
      animateTo(Math.round(current.current), 700);
    },
  };

  return { progress, max: FOLD_OPEN, animateTo, set, dragHandlers };
}
