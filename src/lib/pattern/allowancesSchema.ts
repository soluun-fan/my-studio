import { z } from "zod";
import type { GarmentAllowances } from "@/types/allowance";
import { clothPieceIdSchema } from "./clothPieceIdSchema";

/** One edge: 0–5 cm, the range ALD p.34 gives for allowances and hems (docs/drafting/adaptations.md §5), and a corner style. */
const edgeSchema = z.object({ width: z.number().min(0).max(5), corner: z.enum(["mitred", "squared", "turnedBack"]).optional() });

/** Allowances set by hand (`GarmentSpec.allowances`, plan B6), checked wherever a spec comes in: at most 64 edges a piece. */
export const allowancesSchema: z.ZodType<GarmentAllowances> = z.partialRecord(
  clothPieceIdSchema,
  z.record(z.string().max(64), edgeSchema).refine((edges) => Object.keys(edges).length <= 64),
);
