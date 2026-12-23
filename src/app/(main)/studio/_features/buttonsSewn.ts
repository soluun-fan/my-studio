/** Share of the buttons' step they are done up in: the last one snaps shut before the step ends and the garment is finished. */
const DONE_BY = 0.92;

/**
 * How many of `count` buttons are done up when the buttons' step is `progress` along (0 … 1), with the one being done as a fraction:
 * one after another, each snapping shut at a whole number. The sound (`useSewingSound`) and the needle drawn both follow it.
 */
export function buttonsSewn(progress: number, count: number): number {
  return Math.min(count, (progress / DONE_BY) * count);
}
