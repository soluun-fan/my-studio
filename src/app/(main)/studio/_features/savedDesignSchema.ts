import { z } from "zod";
import { GARMENT_KINDS, STUDIO_GARMENTS } from "@/lib/constants";
import { deelInputSchema } from "@/lib/deel/deelInputSchema";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import type { MeasurementKey } from "@/types/pattern";

/** A measurement inside the same range the sliders allow, so a stale or edited save can never break drafting. */
const measurement = (key: MeasurementKey) => {
  // Widest range any garment the studio saves allows for this measurement (the deel keeps its entries in `deel`).
  const fields = GARMENT_KINDS.flatMap((kind) => KIND_MEASUREMENT_FIELDS[kind].filter((candidate) => candidate.key === key));
  return z.number().min(Math.min(...fields.map((field) => field.min))).max(Math.max(...fields.map((field) => field.max)));
};

/**
 * What the studio keeps in browser storage: the garment spec, the fabric colour picked by hand (null: each fabric's own colour), and whether this pattern
 * has been through the measurement dialog (older saves have no mark, so they count as not sized yet).
 */
export const savedDesignSchema = z.object({
  spec: z.object({
    kind: z.enum(STUDIO_GARMENTS).optional(),
    measurements: z.object({
      chest: measurement("chest"),
      waist: measurement("waist"),
      hip: measurement("hip"),
      length: measurement("length"),
      sleeve: measurement("sleeve"),
    }),
    style: z.object({
      fit: z.enum(["slim", "regular", "oversized"]),
      neckline: z.enum(["crew", "vneck"]),
      seamAllowance: z.union([z.literal(1), z.literal(1.5)]),
    }),
    deel: deelInputSchema.optional(),
  }),
  fabricHex: z.string().regex(/^#[0-9a-f]{6}$/i).nullable(),
  isSized: z.boolean().default(false),
});

export type SavedDesign = z.infer<typeof savedDesignSchema>;
