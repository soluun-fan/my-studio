import { z } from "zod";
import { fabricIdSchema } from "@/lib/cloth/fabricIdSchema";
import { fabricLooksSchema } from "@/lib/cloth/fabricLooksSchema";
import { fabricTuningSchema } from "@/lib/cloth/fabricTuningSchema";
import { pieceFabricsSchema } from "@/lib/cloth/pieceFabricsSchema";
import { pieceContactsSchema } from "@/lib/drape/pieceContactsSchema";
import type { PieceContacts } from "@/types/layers";

// Read as the studio keeps them: only the pieces that have settings (the schema's record over piece ids reads that way too).
const contactsSchema: z.ZodType<PieceContacts> = pieceContactsSchema;
const hex = z.string().regex(/^#[0-9a-f]{6}$/i);

/**
 * The fabric choices the studio keeps in browser storage, apart from the design: the garment's fabric, its physical properties
 * as edited in the Property Editor (they belong to that fabric), the pieces cut from other fabrics and those fabrics' colours, each piece's layer and collision thickness,
 * and each fabric's look (render only).
 * A part that no longer reads (a range narrowed, a piece renamed) is dropped on its own; the rest still opens.
 */
export const savedFabricsSchema = z.object({
  material: fabricIdSchema,
  tuning: fabricTuningSchema.optional().catch(undefined),
  pieceFabrics: pieceFabricsSchema.default({}).catch({}),
  /** Each piece's layer and extra collision thickness (plan D3); absent in saves from before it. */
  pieceContacts: contactsSchema.optional().catch(undefined),
  colours: z.partialRecord(fabricIdSchema, hex).default({}).catch({}),
  looks: fabricLooksSchema.default({}).catch({}),
});

export type SavedFabrics = z.infer<typeof savedFabricsSchema>;
