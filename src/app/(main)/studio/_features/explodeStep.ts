/** Progress closer to its goal than this counts as there. */
const SETTLED = 1e-4;

/**
 * One frame of the separate-pieces view's easing (frame-rate independent): the share of the way from sewn (0) to laid apart (1),
 * moved towards `goal`. Pieces and the seam threads between them (C3) step through it alike, so the threads stay on the cloth.
 */
export function explodeStep(progress: number, goal: number, delta: number): number {
  const next = progress + (goal - progress) * (1 - Math.exp(-delta * 6));
  return Math.abs(goal - next) < SETTLED ? goal : next;
}
