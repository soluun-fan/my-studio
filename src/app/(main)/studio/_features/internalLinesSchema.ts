import { z } from "zod";
const point = z.object({ x: z.number().finite().min(-1000).max(1000), y: z.number().finite().min(-1000).max(1000) });
export const internalLinesSchema = z.array(z.object({
  id: z.string().max(100), pieceId: z.enum(["front", "back", "sleeve", "neckband", "skirtFront", "skirtBack", "pantsFront", "pantsBack", "waistband", "sash", "topBand"]), from: point, to: point,
})).max(500);
