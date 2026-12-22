import { z } from "zod";
import { GRAPHIC } from "@/lib/graphics/graphicSettings";
import { DECORATION_VALUES } from "../decorationValues";

/** Thousandths of the photo's width or height, as `garmentBox`. */
const share = z.number().min(0).max(1000);

/**
 * Decorations seen on the garment (D-82): what each is, where on the garment, and the box round it on the 0–1000 grid; never a size
 * or a shape. No visible ceiling (D-86): `GRAPHIC.most`, the most graphics a design keeps, only bounds a runaway list. Optional, so a reader that leaves the list out is read as having seen none.
 */
export const decorationsReadingSchema = z.array(z.object({
  kind: z.enum(DECORATION_VALUES.kind),
  on: z.enum(DECORATION_VALUES.on),
  box: z.object({ left: share, top: share, right: share, bottom: share }),
})).max(GRAPHIC.most).optional();
