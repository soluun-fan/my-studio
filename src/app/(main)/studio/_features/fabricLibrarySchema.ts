import { z } from "zod";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { fabricTuningSchema } from "@/lib/cloth/fabricTuningSchema";
import { pieceIdSchema } from "@/lib/pattern/pieceIdSchema";
import type { FabricId } from "@/types/fabric";
const physics = { fabric: z.enum(Object.keys(FABRIC_PRESETS) as [FabricId, ...FabricId[]]), tuning: fabricTuningSchema.optional() };
export const fabricLibrarySchema = z.object({
  main: z.object(physics),
  additional: z.array(z.object({ ...physics, id: z.string().min(1).max(100), hex: z.string().regex(/^#[0-9a-f]{6}$/i) })).max(30),
  assignments: z.partialRecord(pieceIdSchema, z.string().max(100)),
}).refine(({ additional, assignments }) => new Set(additional.map((f) => f.id)).size === additional.length && additional.every((f) => f.id !== "main") && Object.values(assignments).every((id) => id === "main" || additional.some((f) => f.id === id)));
