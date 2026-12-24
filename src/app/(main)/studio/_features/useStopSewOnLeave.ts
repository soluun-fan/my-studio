"use client";

import { useEffect, useEffectEvent, useRef } from "react";

type StopSewOnLeave = {
  /** The Try sewing step is open. */
  isSewStep: boolean;
  /** The live cloth the user started is running. */
  isRunning: boolean;
  stop: () => void;
};

/**
 * Step 4 sews only when «Оёдлыг эхлэх» is pressed (D-108); leaving the step stops it, so the other steps show the server's
 * garment, the one to judge.
 */
export function useStopSewOnLeave({ isSewStep, isRunning, stop }: StopSewOnLeave) {
  const wasSewStep = useRef(isSewStep);
  const stopSewing = useEffectEvent(() => { if (isRunning) stop(); });
  useEffect(() => {
    if (wasSewStep.current && !isSewStep) stopSewing();
    wasSewStep.current = isSewStep;
  }, [isSewStep]);
}
