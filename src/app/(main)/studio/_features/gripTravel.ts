type Px = { x: number; y: number };

/** An axis seen nearly end on moves few pixels per cm: below this share of its full length on screen it counts as this much. */
const LEAST = 0.45;

/**
 * How far (cm) a grip was pulled along its own direction. `axis`: the pixels 1 cm along it covers on screen, now; `scale`: the
 * pixels 1 cm covers there seen square on. So the grip follows the finger from any camera, and never races when seen end on.
 */
export function gripTravel(moved: Px, axis: Px, scale: number): number {
  const length = Math.hypot(axis.x, axis.y);
  if (length < 1e-6 || scale <= 0) return 0;
  return (moved.x * axis.x + moved.y * axis.y) / length / Math.max(length, scale * LEAST);
}
