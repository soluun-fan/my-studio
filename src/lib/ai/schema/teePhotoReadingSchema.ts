import { z } from "zod";
import { CLOTH_VALUES } from "@/lib/cloth/clothValues";
import { EVERYDAY_FABRICS } from "@/lib/cloth/everydayFabrics";
import { PHOTO_PRINTS } from "@/lib/cloth/photoPrints";
import { SLEEVE_STYLES } from "@/lib/pattern/sleeveStyles";
import { GARMENT_TYPES } from "../garmentTypes";
import { UNDRAFTED_DETAILS } from "../undraftedDetails";
import { addedPartsReadingSchema } from "./addedPartsReadingSchema";
import { decorationsReadingSchema } from "./decorationsReadingSchema";
import { readingField } from "./readingField";
import type { PlacedMotif } from "@/types/prints";

/** Thousandths of the photo's width or height: Qwen-VL's own grid for locating things, which it also used when asked for percent (2026-12-11). */
const share = z.number().min(0).max(1000);
const NOT_SEEN = { value: "none", confidence: "low", source: "guessed" } as const;

/**
 * What the AI returns for a garment photo: which garment it is, the style choices and named lengths that apply, and what it is
 * made of (one of the studio's fabrics, and its print), so the 3D garment can look like the photo, and details seen that Uran does not draft yet. Colours are measured from the
 * photo's pixels instead (`photoColours`). The studio turns the named lengths into centimetres; the AI never returns measurements or geometry.
 */
export const teePhotoReadingSchema = z.object({
  garment: z.enum(["tee", "dress", "skirt", "pants", "deel", "jacket", "vest", "other"]),
  /** The garment in everyday words (D-93), made as the nearest drafted garment (`readingOfType`); asked with the extras (`EXTRA_READING_FIELDS`). Left out or unreadable: `garment` alone, as before. */
  garmentType: z.enum(GARMENT_TYPES).optional().catch(undefined),
  fit: readingField(z.enum(["slim", "regular", "oversized"])),
  neckline: readingField(z.enum(["crew", "vneck", "scoop", "square", "boat", "off_shoulder"])),
  skirtShape: readingField(z.enum(["straight", "flared", "gathered"])),
  sleeve: readingField(z.enum(["short", "three_quarter", "long"])),
  /** How a tee's sleeve is cut: every style the studio drafts (E1). */
  sleeveStyle: readingField(z.enum(SLEEVE_STYLES)),
  bodyLength: readingField(z.enum(["cropped", "regular", "longline"])),
  hemShape: readingField(z.enum(["straight", "shirttail", "high_low"])).catch({ value: "straight", confidence: "low", source: "guessed" }),
  sideSlits: readingField(z.enum(["none", "slits"])).catch(NOT_SEEN),
  legShape: readingField(z.enum(["straight", "wide", "tapered", "flared"])).catch({ value: "straight", confidence: "low", source: "guessed" }),
  lengthClass: readingField(z.enum(["short", "medium", "long"])),
  /** How wide a dress's or deel's belt or sash looks (D-70); only used when `details` names one. */
  beltWidth: readingField(z.enum(["narrow", "medium", "wide"])).catch({ value: "narrow", confidence: "low", source: "guessed" }),
  /** Contrast edging round a deel's or dress's edges, and a deel's knot buttons; a reader that leaves them out reads "none". */
  trimColour: readingField(z.enum(["none", "contrast"])).catch(NOT_SEEN),
  knotButtons: readingField(z.enum(["none", "few", "several"])).catch(NOT_SEEN),
  /** A tee's or jacket's collar (plan E1, D-49–D-52); "none" for a rib neckband or no collar at all. */
  collar: readingField(z.enum(["none", "polo", "mandarin", "shirt", "henley"])),
  /** A deel's own parts (plan P1): its collar, how its sleeves end and which side its front laps to. Asked apart (D-87): left out reads the drafted default. */
  deelCollar: readingField(z.enum(["stand", "none"])).catch({ value: "stand", confidence: "low", source: "guessed" }),
  deelSleeveEnd: readingField(z.enum(["plain", "hoof_cuff"])).catch({ value: "plain", confidence: "low", source: "guessed" }),
  /** A deel's sleeve ends finished in a band of another colour (a turned-back cuff); a reader that leaves it out reads "plain". */
  cuff: readingField(z.enum(["plain", "contrast"])).catch({ value: "plain", confidence: "low", source: "guessed" }),
  /** How a contrast edging shows, the sash's own pattern and what is worn at the waist (D-77); a reader that leaves one out reads its first value. */
  trimWidth: readingField(z.enum(["line", "band", "double"])).catch({ value: "line", confidence: "low", source: "guessed" }),
  sashPattern: readingField(z.enum(["plain", "brocade", "embroidered", "striped"])).catch({ value: "plain", confidence: "low", source: "guessed" }),
  beltKind: readingField(z.enum(["sash", "leather_buckle", "cord_tassels", "corset"])).catch({ value: "sash", confidence: "low", source: "guessed" }),
  deelOpening: readingField(z.enum(["right", "left"])).catch({ value: "right", confidence: "low", source: "guessed" }),
  /** The cloth as the reader names it outright; the studio picks the fabric from the properties below (`fabricFromCloth`, plan E4). */
  fabric: readingField(z.enum(EVERYDAY_FABRICS)),
  clothKind: readingField(z.enum(CLOTH_VALUES.clothKind)),
  clothWeight: readingField(z.enum(CLOTH_VALUES.clothWeight)),
  clothDrape: readingField(z.enum(CLOTH_VALUES.clothDrape)),
  clothSheen: readingField(z.enum(CLOTH_VALUES.clothSheen)),
  clothStretch: readingField(z.enum(CLOTH_VALUES.clothStretch)),
  clothSurface: readingField(z.enum(CLOTH_VALUES.clothSurface)),
  print: readingField(z.enum(PHOTO_PRINTS)),
  /** What is worn below a top (`LOWER_PHOTO_PARTS`); a reader that leaves it out read none, as before (the 3D Underneath stays off). */
  lowerGarment: readingField(z.enum(["none", "jeans", "trousers", "shorts", "skirt"])).catch(NOT_SEEN),
  lowerFit: readingField(z.enum(["slim", "regular", "wide"])).catch({ value: "regular", confidence: "low", source: "guessed" }),
  lowerLength: readingField(z.enum(["short", "medium", "long"])).catch({ value: "long", confidence: "low", source: "guessed" }),
  /** One ornament placed on the garment (D-79); left out (an older reader, or one that did not answer it) reads as none. */
  placedMotif: readingField(z.enum(["none", "chest_roundel", "back_roundel", "hem_border", "sleeve_bands", "badge"] as const satisfies readonly PlacedMotif[])).optional().catch(undefined),
  /** Where the garment lies in the photo, in thousandths of its width (left, right) and height (top, bottom). */
  garmentBox: z.object({ left: share, top: share, right: share, bottom: share }),
  /** Seen but not drafted (a hood, pockets): only named in the studio, never drafted or guessed at. */
  details: z.array(z.enum(UNDRAFTED_DETAILS)).max(6),
  /** Ruffles, tiers, bands and patches sewn on, which Uran generates (`withReadParts`). */
  parts: addedPartsReadingSchema.catch(undefined),
  /** Decorations placed on the garment and their boxes (D-82); a reader that leaves them out saw none. */
  decorations: decorationsReadingSchema.catch(undefined),
});
