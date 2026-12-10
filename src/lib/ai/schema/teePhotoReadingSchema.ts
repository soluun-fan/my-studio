import { z } from "zod";
import { FABRIC_IDS } from "@/lib/cloth/fabricIds";
import { FABRIC_PRINTS } from "@/lib/cloth/fabricPrints";
import { readingField } from "./readingField";

const share = z.number().min(0).max(100);

/**
 * What the AI returns for a garment photo: which garment it is, the style choices and named lengths that apply, and what it is
 * made of (one of the studio's fabrics, and its print), so the 3D garment can look like the photo. Colours are measured from the
 * photo's pixels instead (`photoColours`). The studio turns the named lengths into centimetres; the AI never returns measurements or geometry.
 */
export const teePhotoReadingSchema = z.object({
  garment: z.enum(["tee", "dress", "skirt", "pants", "deel", "other"]),
  fit: readingField(z.enum(["slim", "regular", "oversized"])),
  neckline: readingField(z.enum(["crew", "vneck"])),
  sleeve: readingField(z.enum(["short", "three_quarter", "long"])),
  bodyLength: readingField(z.enum(["cropped", "regular", "longline"])),
  lengthClass: readingField(z.enum(["short", "medium", "long"])),
  fabric: readingField(z.enum(FABRIC_IDS)),
  print: readingField(z.enum(FABRIC_PRINTS)),
  /** Where the garment lies in the photo, in percent of its width (left, right) and height (top, bottom). */
  garmentBox: z.object({ left: share, top: share, right: share, bottom: share }),
});
