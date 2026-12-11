import type { GarmentKind } from "@/types/pattern";
import type { PhotoPose, ScanRegions } from "@/types/photo";

/** Share of the hip span left off each side, where a hanging arm may stand in front of the garment. */
const SIDE_MARGIN = 0.2;
/** Where the garment's colour is sampled, as shares of the shoulder-to-hip span: below the bust on a top, just below the hip joints on a skirt or trousers (the torso above is bare). */
const BAND = { top: [0.45, 0.6], bottom: [1.08, 1.2] } as const;
/** Half the width (share of the hip span) of the column followed down each trouser leg, centred on the knee. */
const LEG_HALF = 0.2;

/**
 * Where a photo's garment is sampled and its hem followed, in the picture's pixels (`pose` too). A top or dress: between the
 * hips below the bust, one column. A skirt: just below the hip joints, one column. Trousers: the same sample, then a column
 * down each leg, as the gap between the legs is not the garment.
 */
export function photoRegions(pose: PhotoPose, kind: GarmentKind, width: number): ScanRegions {
  const shoulderY = (pose.shoulderL.y + pose.shoulderR.y) / 2, hipY = (pose.hipL.y + pose.hipR.y) / 2, torso = hipY - shoulderY;
  const hipLeft = Math.min(pose.hipL.x, pose.hipR.x), hipRight = Math.max(pose.hipL.x, pose.hipR.x), span = hipRight - hipLeft;
  const clampX = (x: number) => Math.min(width - 1, Math.max(0, Math.round(x)));
  const isBottom = kind === "skirt" || kind === "pants";
  const [from, to] = BAND[isBottom ? "bottom" : "top"];
  const band = { x0: clampX(hipLeft + span * SIDE_MARGIN), x1: clampX(hipRight - span * SIDE_MARGIN), y0: Math.round(shoulderY + torso * from), y1: Math.round(shoulderY + torso * to) };
  if (kind !== "pants") return { band, columns: [{ x0: band.x0, x1: band.x1, top: band.y1 }] };
  const columns = [pose.kneeL, pose.kneeR].map((knee) => ({ x0: clampX(knee.x - span * LEG_HALF), x1: clampX(knee.x + span * LEG_HALF), top: band.y1 }));
  return { band, columns };
}
