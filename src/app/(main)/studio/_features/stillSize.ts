import type { StillSize } from "@/types/renderStill";
import { STILL } from "./stillSettings";

/** The pixel size of a still for a window of the given shape (width / height). */
export function stillSize(size: StillSize, aspect: number) {
  const long = STILL.longSide[size];
  return aspect >= 1 ? { width: long, height: Math.round(long / aspect) } : { width: Math.round(long * aspect), height: long };
}
