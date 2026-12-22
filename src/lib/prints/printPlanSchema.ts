import { z } from "zod";
import { FABRIC_PRINTS } from "@/lib/cloth/fabricPrints";
import type { KheeId, PrintPlan } from "@/types/prints";

const hex = z.string().regex(/^#[0-9a-f]{6}$/i).transform((value) => value.toLowerCase());
const khee = z.enum(["olzii", "khas", "alkhan", "oroolt", "tumenNaslan"] as const satisfies readonly KheeId[]);
const pieceDye = z.object({ hex: hex.optional(), print: z.enum(FABRIC_PRINTS).optional(), printHex: hex.optional() });

/** How the print is laid on a design's pieces (D-72), checked wherever a saved design comes in; a part that no longer reads is dropped. */
export const printPlanSchema: z.ZodType<PrintPlan, unknown> = z.object({
  pieces: z.record(z.string().min(1).max(40), pieceDye).optional().catch(undefined),
  isUnmatched: z.boolean().optional().catch(undefined),
  isOneWay: z.boolean().optional().catch(undefined),
  border: z.object({ khee, depthCm: z.number().min(2).max(30), hex: hex.optional() }).optional().catch(undefined),
  motif: z.object({ khee, at: z.enum(["centreBack", "centreFront"]), widthCm: z.number().min(4).max(40), hex: hex.optional() }).optional().catch(undefined),
}) as z.ZodType<PrintPlan, unknown>;
