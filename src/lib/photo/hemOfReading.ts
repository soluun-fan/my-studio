import type { GarmentKind } from "@/types/pattern";
import type { PhotoPose } from "@/types/photo";

/** A top's measured hem this far (shoulder-to-hip spans) below the reader's box has run on into what is worn under it. */
const RUNS_ON = 0.4;
/** Both ends this far down the photo (shares of its height): the frame cut the garment off, and the box ends there for the same reason. */
const CUT_OFF = { measured: 0.98, box: 0.85 };

/**
 * The hem used (pixels down the photo): the one measured from the pixels, else the bottom of the reader's box. For a top the box
 * also wins when the measured hem lies far below it: trousers or a skirt of the top's own colour hide where it ends.
 */
export function hemOfReading(kind: GarmentKind, measured: number | null, boxBottom: number, pose: PhotoPose, photoHeight: number): number {
  if (measured === null) return boxBottom;
  if (measured >= photoHeight * CUT_OFF.measured && boxBottom >= photoHeight * CUT_OFF.box) return measured;
  const torso = (pose.hipL.y + pose.hipR.y - pose.shoulderL.y - pose.shoulderR.y) / 2;
  return kind === "tee" && measured - boxBottom > torso * RUNS_ON ? boxBottom : measured;
}
