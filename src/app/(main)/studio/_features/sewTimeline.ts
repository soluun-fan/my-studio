import type { SewAlongStep } from "@/types/sewAlong";

/** Seconds the camera takes to move to a step, and the pause after its needle is done. */
const TIMES = { camera: 1.6, pause: 1.4 };

/**
 * Where a step stands `elapsed` seconds in: how far the camera has moved (0–1), how far the needle has gone (0–1) and
 * whether the step is over. The camera moves first, then the needle runs, then a short pause.
 */
export function sewTimeline(step: SewAlongStep, elapsed: number): { camera: number; needle: number; isOver: boolean; length: number } {
  const length = TIMES.camera + step.seconds + TIMES.pause;
  return {
    camera: Math.min(1, elapsed / TIMES.camera),
    needle: Math.min(1, Math.max(0, (elapsed - TIMES.camera) / step.seconds)),
    isOver: elapsed >= length,
    length,
  };
}
