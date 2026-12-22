import { withTrimDyes } from "@/lib/pattern/withTrimDyes";
import type { TeePhotoReading } from "@/types/ai";
import type { GarmentSpec } from "@/types/pattern";
import type { PhotoScan } from "@/types/photo";

/**
 * A garment read from a photo with its trims: the sash in the belt's colour measured at the waist, a deel's edging strips in the
 * edging's colour when the reader saw a contrast edging and the pixels found its colour (else they stay the garment's: no colour is
 * better than a wrong one), and no knot buttons on a deel the reader plainly saw without them. Their places stay the drafted ones.
 */
export function withPhotoTrims(spec: GarmentSpec, reading: Pick<TeePhotoReading, "trimColour" | "knotButtons">, scan: Pick<PhotoScan, "beltHex" | "trimHex"> | null): GarmentSpec {
  const isDeel = spec.kind === "deel";
  const beltHex = spec.style.hasSash ? scan?.beltHex ?? null : null;
  const trimHex = isDeel && reading.trimColour.value === "contrast" ? scan?.trimHex ?? null : null;
  const isKnotless = isDeel && reading.knotButtons.value === "none" && reading.knotButtons.source === "detected";
  const dyed = beltHex || trimHex ? withTrimDyes(spec, { ...(beltHex && { beltHex }), ...(trimHex && { trimHex }) }) : spec;
  return isKnotless ? { ...dyed, style: { ...dyed.style, deelButtons: "none" } } : dyed;
}
