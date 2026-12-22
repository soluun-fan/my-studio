"use client";

import { useCallback, useRef, useState } from "react";
import type { SewAlongStep } from "@/types/sewAlong";
import { sewTimeline } from "./sewTimeline";

/**
 * The sew-along's player: which step is on, whether it plays, and the seconds into the step (`clock`, moved on by the 3D scene each
 * frame through `advance`, so React renders only when the step changes). Playing runs on to the next step; after the last it is done.
 */
export function useSewAlongPlayer(steps: SewAlongStep[]) {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isDone, setIsDone] = useState(false);
  const clock = useRef({ elapsed: 0, step: 0, isPlaying: true, isDone: false });

  const goTo = useCallback((next: number) => {
    const at = Math.max(0, Math.min(steps.length - 1, next));
    clock.current = { ...clock.current, elapsed: 0, step: at, isDone: false };
    setStep(at);
    setIsDone(false);
  }, [steps.length]);

  const advance = useCallback((seconds: number) => {
    const now = clock.current;
    if (!now.isPlaying || now.isDone) return;
    now.elapsed += seconds;
    if (!sewTimeline(steps[now.step], now.elapsed).isOver) return;
    if (now.step < steps.length - 1) goTo(now.step + 1);
    else {
      now.isDone = true;
      setIsDone(true);
    }
  }, [steps, goTo]);

  const setPlaying = useCallback((playing: boolean) => {
    clock.current.isPlaying = playing;
    setIsPlaying(playing);
  }, []);

  return {
    step, isPlaying, isDone, clock, advance, goTo,
    toggle: () => setPlaying(!clock.current.isPlaying),
    next: () => goTo(step + 1),
    previous: () => goTo(step - 1),
    restart: () => { goTo(0); setPlaying(true); },
  };
}
