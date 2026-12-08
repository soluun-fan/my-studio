import { z } from "zod";
import { FABRIC_PRINTS } from "@/lib/cloth/fabricPrints";
import { GARMENT_KINDS } from "@/lib/constants";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import type { MeasurementKey } from "@/types/pattern";

/** A measurement inside the same range the sliders allow, so a stale or edited save can never break drafting. */
const measurement = (key: MeasurementKey) => {
  // Widest range any garment allows for this measurement.
  const fields = Object.values(KIND_MEASUREMENT_FIELDS).flatMap((list) => list.filter((candidate) => candidate.key === key));
  return z.number().min(Math.min(...fields.map((field) => field.min))).max(Math.max(...fields.map((field) => field.max)));
};

const color = z.string().regex(/^#[0-9a-f]{6}$/i).nullable();

/** What the studio keeps in browser storage: the garment spec, the fabric colour picked by hand (null: each fabric's own colour), and the pattern with its colour (designs saved earlier have none). */
export const savedDesignSchema = z.object({
  spec: z.object({
    kind: z.enum(GARMENT_KINDS).optional(),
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
  }),
  fabricHex: color,
  print: z.enum(FABRIC_PRINTS).default("plain"),
  printHex: color.default(null),
});

export type SavedDesign = z.infer<typeof savedDesignSchema>;

/** The colours and pattern picked by hand. */
export type PickedDye = Omit<SavedDesign, "spec">;
