import { z } from "zod";
import { DECORATION_VALUES } from "../decorationValues";

/** Thousandths of the photo's width or height, as `garmentBox`. */
const share = z.number().min(0).max(1000);

/** The most decorations a reading lists. */
const MOST_DECORATIONS = 6;

/**
 * Decorations seen on the garment (D-82): what each is, where on the garment, and the box round it on the 0–1000 grid; never a size
 * or a shape. Optional, so a reader that leaves the list out is read as having seen none.
 */
export const decorationsReadingSchema = z.array(z.object({
  kind: z.enum(DECORATION_VALUES.kind),
  on: z.enum(DECORATION_VALUES.on),
  box: z.object({ left: share, top: share, right: share, bottom: share }),
})).max(MOST_DECORATIONS).optional();
