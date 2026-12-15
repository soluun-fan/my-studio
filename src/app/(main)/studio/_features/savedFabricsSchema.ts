import { z } from "zod";
import { fabricIdSchema } from "@/lib/cloth/fabricIdSchema";
import { fabricLooksSchema } from "@/lib/cloth/fabricLooksSchema";
import { fabricTuningSchema } from "@/lib/cloth/fabricTuningSchema";
import { pieceFabricsSchema } from "@/lib/cloth/pieceFabricsSchema";

const hex = z.string().regex(/^#[0-9a-f]{6}$/i);

/**
 * The fabric choices the studio keeps in browser storage, apart from the design: the garment's fabric, its physical properties
 * as edited in the Property Editor (they belong to that fabric), the pieces cut from other fabrics and those fabrics' colours,
 * and each fabric's look (render only).
 * A part that no longer reads (a range narrowed, a piece renamed) is dropped on its own; the rest still opens.
 */
export const savedFabricsSchema = z.object({
  material: fabricIdSchema,
  tuning: fabricTuningSchema.optional().catch(undefined),
  pieceFabrics: pieceFabricsSchema.default({}).catch({}),
  colours: z.partialRecord(fabricIdSchema, hex).default({}).catch({}),
  looks: fabricLooksSchema.default({}).catch({}),
});

export type SavedFabrics = z.infer<typeof savedFabricsSchema>;
