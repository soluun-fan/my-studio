import { withTrimDyes } from "@/lib/pattern/withTrimDyes";
import type { TeePhotoReading } from "@/types/ai";
import type { GarmentSpec } from "@/types/pattern";
import type { PhotoScan } from "@/types/photo";

/**
 * A garment read from a photo with its trims: the sash in the belt's colour measured at the waist, a deel's edging strips in the
 * edging's colour when the reader saw a contrast edging and the pixels found its colour (and its sleeve facings, turned out as a cuff,
 * in a contrast cuff's, likewise) (else they stay the garment's: no colour is
 * better than a wrong one), and no knot buttons on a deel the reader plainly saw without them. Their places stay the drafted ones.
 */
export function withPhotoTrims(spec: GarmentSpec, reading: Pick<TeePhotoReading, "trimColour" | "knotButtons"> & Partial<Pick<TeePhotoReading, "cuff">>, scan: Pick<PhotoScan, "beltHex" | "trimHex" | "cuffHex"> | null): GarmentSpec {
  const isDeel = spec.kind === "deel";
  const beltHex = spec.style.hasSash ? scan?.beltHex ?? null : null;
  const trimHex = isDeel && reading.trimColour.value === "contrast" ? scan?.trimHex ?? null : null;
  const cuffHex = isDeel && reading.cuff?.value === "contrast" ? scan?.cuffHex ?? null : null;
  const isKnotless = isDeel && reading.knotButtons.value === "none" && reading.knotButtons.source === "detected";
  const dyed = beltHex || trimHex || cuffHex ? withTrimDyes(spec, { ...(beltHex && { beltHex }), ...(trimHex && { trimHex }), ...(cuffHex && { cuffHex }) }) : spec;
  return isKnotless ? { ...dyed, style: { ...dyed.style, deelButtons: "none" } } : dyed;
}
