import type { GarmentKind } from "@/types/pattern";

/** A top's measured hem this far (share of the photo's height) below the reader's box has run on into what is worn under it. */
const RUNS_ON = 0.12;

/**
 * The hem used (pixels down the photo): the one measured from the pixels, else the bottom of the reader's box. For a top the box
 * also wins when the measured hem lies far below it: trousers or a skirt of the top's own colour hide where it ends.
 */
export function hemOfReading(kind: GarmentKind, measured: number | null, boxBottom: number, photoHeight: number): number {
  if (measured === null) return boxBottom;
  return kind === "tee" && measured - boxBottom > photoHeight * RUNS_ON ? boxBottom : measured;
}
