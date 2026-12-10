import { z } from "zod";
import { FABRIC_PRINTS } from "@/lib/cloth/fabricPrints";
import { COLOURWAYS_MAX, GARMENT_KINDS, STUDIO_GARMENTS } from "@/lib/constants";
import { deelInputSchema } from "@/lib/deel/deelInputSchema";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import type { MeasurementKey } from "@/types/pattern";

/** A measurement inside the same range the sliders allow, so a stale or edited save can never break drafting. */
const measurement = (key: MeasurementKey) => {
  // Widest range any garment the studio saves allows for this measurement (the deel keeps its entries in `deel`).
  const fields = GARMENT_KINDS.flatMap((kind) => KIND_MEASUREMENT_FIELDS[kind].filter((candidate) => candidate.key === key));
  return z.number().min(Math.min(...fields.map((field) => field.min))).max(Math.max(...fields.map((field) => field.max)));
};

const color = z.string().regex(/^#[0-9a-f]{6}$/i).nullable();
/** Colours and pattern of one colourway (null: picked by nothing, so the fabric's own colour or one that stands out). */
const dye = { fabricHex: color, print: z.enum(FABRIC_PRINTS).default("plain"), printHex: color.default(null) };

/**
 * What the studio keeps in browser storage: the garment spec, the fabric colour picked by hand (null: each fabric's own colour), the
 * pattern with its colour (designs saved earlier have none), and every colourway with the one shown (saved earlier: just this one).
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
  ...dye,
  colourways: z.array(z.object(dye)).max(COLOURWAYS_MAX).default([]),
  colourway: z.number().int().min(0).default(0),
});

export type SavedDesign = z.infer<typeof savedDesignSchema>;

/** The colours and pattern picked by hand, with every colourway. */
export type PickedDye = Omit<SavedDesign, "spec">;

/** One colourway: the garment's colours and pattern, picked by hand. */
export type Colourway = SavedDesign["colourways"][number];
