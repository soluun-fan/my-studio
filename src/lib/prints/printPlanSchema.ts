import { z } from "zod";
import { FABRIC_PRINTS } from "@/lib/cloth/fabricPrints";
import { PHOTO_CROP } from "@/lib/photo/photoCropSettings";
import type { KheeId, PrintPlan } from "@/types/prints";

const hex = z.string().regex(/^#[0-9a-f]{6}$/i).transform((value) => value.toLowerCase());
const khee = z.enum(["olzii", "khas", "alkhan", "oroolt", "tumenNaslan", "roundel"] as const satisfies readonly KheeId[]);
/** A small picture cut from a photo (D-77): a data URL, kept small (`PHOTO_CROP.mostChars`) so a design still fits in browser storage. */
const picture = z.string().max(PHOTO_CROP.mostChars).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/);
const pieceDye = z.object({ hex: hex.optional(), print: z.enum(FABRIC_PRINTS).optional(), printHex: hex.optional() });

/** How the print is laid on a design's pieces (D-72), checked wherever a saved design comes in; a part that no longer reads is dropped. */
export const printPlanSchema: z.ZodType<PrintPlan, unknown> = z.object({
  pieces: z.record(z.string().min(1).max(40), pieceDye).optional().catch(undefined),
  isUnmatched: z.boolean().optional().catch(undefined),
  isOneWay: z.boolean().optional().catch(undefined),
  border: z.object({ khee, depthCm: z.number().min(2).max(30), hex: hex.optional() }).optional().catch(undefined),
  motif: z.object({ khee, at: z.enum(["centreBack", "centreFront"]), widthCm: z.number().min(4).max(40), hex: hex.optional() }).optional().catch(undefined),
  sleeveBands: z.object({ khee, depthCm: z.number().min(2).max(20), hex: hex.optional() }).optional().catch(undefined),
  photoTile: z.object({ src: picture, widthCm: z.number().min(2).max(60) }).optional().catch(undefined),
  badge: z.object({ src: picture, at: z.enum(["leftChest", "centreFront", "centreBack"]), widthCm: z.number().min(3).max(40) }).optional().catch(undefined),
}) as z.ZodType<PrintPlan, unknown>;
