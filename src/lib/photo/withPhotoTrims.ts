import { withSashLook } from "@/lib/pattern/withSashLook";
import { withTrimDyes } from "@/lib/pattern/withTrimDyes";
import type { TeePhotoReading } from "@/types/ai";
import type { GarmentSpec } from "@/types/pattern";
import type { PhotoScan } from "@/types/photo";
import { beltKindOfPhoto } from "./beltKindOfPhoto";

type TrimReading = Pick<TeePhotoReading, "trimColour" | "knotButtons"> & Partial<Pick<TeePhotoReading, "cuff" | "trimWidth" | "sashPattern" | "beltKind">>;

/**
 * A garment read from a photo with its trims: the sash in the belt's colour measured at the waist, a deel's edging strips in the
 * edging's colour when the reader saw a contrast edging and the pixels found its colour (and its sleeve facings, turned out as a cuff,
 * in a contrast cuff's, likewise) (else they stay the garment's: no colour is
 * better than a wrong one), and no knot buttons on a deel the reader plainly saw without them. Their places stay the drafted ones.
 * How wide the edging shows, the sash's own surface (in the belt's second colour) and what is worn at the waist (D-77) as read; a
 * silver buckled belt on a deel is the мөнгөн бүс (D-91, `beltKindOfPhoto`).
 */
export function withPhotoTrims(spec: GarmentSpec, reading: TrimReading, scan: Pick<PhotoScan, "beltHex" | "trimHex" | "cuffHex" | "beltAccentHex"> | null): GarmentSpec {
  const isDeel = spec.kind === "deel";
  const belt = spec.style.hasSash ? beltKindOfPhoto(reading.beltKind?.value, isDeel, scan?.beltHex, scan?.beltAccentHex) : { isSilverMain: false };
  const beltHex = spec.style.hasSash && !belt.isSilverMain ? scan?.beltHex ?? null : null;
  const trimHex = isDeel && reading.trimColour.value === "contrast" ? scan?.trimHex ?? null : null;
  const cuffHex = isDeel && reading.cuff?.value === "contrast" ? scan?.cuffHex ?? null : null;
  const isKnotless = isDeel && reading.knotButtons.value === "none" && reading.knotButtons.source === "detected";
  const dyed = beltHex || trimHex || cuffHex ? withTrimDyes(spec, { ...(beltHex && { beltHex }), ...(trimHex && { trimHex }), ...(cuffHex && { cuffHex }) }) : spec;
  const trimWidth = trimHex && reading.trimWidth && reading.trimWidth.value !== "line" ? reading.trimWidth.value : undefined;
  const style = { ...dyed.style, ...(isKnotless && { deelButtons: "none" as const }), ...(trimWidth && { deelTrimWidth: trimWidth }) };
  const kind = "kind" in belt ? belt.kind : undefined;
  const pattern = spec.style.hasSash && reading.sashPattern?.value !== "plain" ? reading.sashPattern?.value : undefined;
  return withSashLook({ ...dyed, style }, { pattern, ...(kind && { kind }), accentHex: scan?.beltAccentHex ?? null });
}
