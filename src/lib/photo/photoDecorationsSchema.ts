import { z } from "zod";
import { DECORATION_VALUES } from "@/lib/ai/decorationValues";
import { GRAPHIC } from "@/lib/graphics/graphicSettings";
import { PHOTO_CROP } from "@/lib/photo/photoCropSettings";
import type { PhotoDecoration } from "@/types/photoDecoration";

const cm = z.number().finite().min(-200).max(400);

/** Decorations cut from a photo (D-82) as this tab keeps them for the studio, checked before they are placed; pictures small, no ceiling of six (D-86), only the design's safety bound `GRAPHIC.most`. */
export const photoDecorationsSchema: z.ZodType<PhotoDecoration[]> = z.array(z.object({
  kind: z.enum(DECORATION_VALUES.kind),
  spot: z.object({
    region: z.enum(["front", "back", "sleeve", "collar"]), side: z.enum(["left", "right"]),
    acrossCm: cm, downShare: z.number().min(0).max(1), downCm: cm, widthCm: z.number().min(0.5).max(200), aspect: z.number().min(0.01).max(100),
  }),
  src: z.string().max(PHOTO_CROP.mostChars).regex(/^data:image\/png;base64,[A-Za-z0-9+/=]+$/),
  hex: z.string().regex(/^#[0-9a-f]{6}$/).optional().catch(undefined),
})).max(GRAPHIC.most);
