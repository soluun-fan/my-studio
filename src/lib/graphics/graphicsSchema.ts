import { z } from "zod";
import { DECORATION_VALUES } from "@/lib/ai/decorationValues";
import type { PieceGraphic } from "@/types/pieceGraphic";
import { GRAPHIC } from "./graphicSettings";

const cm = z.number().min(-600).max(600);
const graphic = z.object({
  id: z.custom<PieceGraphic["id"]>((value) => typeof value === "string" && /^graphic-[1-9]\d{0,3}$/.test(value)),
  piece: z.string().min(1).max(40) as z.ZodType<PieceGraphic["piece"]>,
  name: z.string().max(120),
  // Only pictures, as data URLs: nothing is fetched from elsewhere.
  src: z.string().max(GRAPHIC.mostChars).regex(/^data:image\/(png|jpeg|svg\+xml);base64,[A-Za-z0-9+/=]+$/),
  x: cm,
  y: cm,
  width: z.number().min(GRAPHIC.smallestCm).max(GRAPHIC.widestCm),
  aspect: z.number().min(0.01).max(100),
  angle: z.number().min(-360).max(360),
  motif: z.object({ khee: z.enum(["olzii", "khas", "alkhan", "oroolt", "tumenNaslan", "roundel"]) }).optional().catch(undefined),
  decoration: z.object({ kind: z.enum(DECORATION_VALUES.kind) }).optional().catch(undefined),
  side: z.enum(["left", "right"]).optional().catch(undefined),
  face: z.enum(["front", "back"]).optional().catch(undefined),
});

/** A design's graphics (F4), checked wherever a saved design comes in: ids unique, a few at most. */
export const graphicsSchema = z.array(graphic).max(GRAPHIC.most).refine((list) => new Set(list.map(({ id }) => id)).size === list.length);
