/** Eased 0..1 progress of `p` through [from, to] (smoothstep); 0 before, 1 after. */
export function storySpan(p: number, from: number, to: number): number {
  const t = Math.min(1, Math.max(0, (p - from) / (to - from)));
  return t * t * (3 - 2 * t);
}
