/**
 * ALD p.16 size-step adjustment (docs/drafting/measurements.md §4): the front-neck height line rises
 * 0.5 cm per size above size 14 (bust 92). Steps are 4 cm of bust up to 104, then 6 cm; fractional steps count.
 * Takes and returns mm.
 */
export function sizeStepExtra(bust: number): number {
  if (bust <= 920) return 0;
  const steps = bust <= 1040 ? (bust - 920) / 40 : 3 + (bust - 1040) / 60;
  return 5 * steps;
}
