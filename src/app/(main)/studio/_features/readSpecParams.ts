import { z } from "zod";
import { DEFAULT_SPEC, GARMENT_KINDS } from "@/lib/constants";
import { addedPartsSchema } from "@/lib/pattern/addedPartsSchema";
import { styleSchema } from "@/lib/pattern/styleSchema";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import type { GarmentSpec, MeasurementKey } from "@/types/pattern";

const specParamsSchema = z.object({
  garment: z.enum(GARMENT_KINDS).default("tee"),
  fit: z.enum(["slim", "regular", "oversized"]),
  neckline: styleSchema.shape.neckline,
  skirt: styleSchema.shape.skirt,
  sash: z.literal("1").optional(),
  sleeveStyle: styleSchema.shape.sleeveStyle,
  collar: styleSchema.shape.collar,
  closure: styleSchema.shape.closure,
  hem: styleSchema.shape.hem,
  slits: z.literal("1").optional(),
  pocket: z.literal("1").optional(),
  cuffs: z.literal("1").optional(),
  sleeve: z.coerce.number(),
  length: z.coerce.number(),
  parts: z.string().max(4000).optional(),
});

/** The generated parts in a link (`&parts=`, JSON); none when they do not read, so the garment still opens. */
function partsOf(text: string | undefined): Pick<GarmentSpec, "addedParts"> {
  try {
    const parsed = addedPartsSchema.safeParse(JSON.parse(text ?? "[]"));
    return parsed.success && parsed.data.length ? { addedParts: parsed.data } : {};
  } catch {
    return {};
  }
}

/**
 * The garment from a `?garment=&fit=&neckline=&sleeve=&length=` link (a dress also `&skirt=&sash=1`, a tee `&sleeveStyle=&collar=&closure=&hem=&slits=1&pocket=1&cuffs=1`, any `&parts=`) (made by `studioSpecHref`, e.g. after a photo
 * reading), on top of the default measurements. A link without `garment` is a tee. Undefined when any value is
 * missing or outside the range its garment allows.
 */
export function readSpecParams(params: Record<string, string | string[] | undefined>): GarmentSpec | undefined {
  const parsed = specParamsSchema.safeParse(params);
  if (!parsed.success) return undefined;
  const { garment, fit, neckline, skirt, sash, sleeveStyle, collar, closure, hem, slits, pocket, cuffs, sleeve, length, parts } = parsed.data;
  const isInRange = (key: MeasurementKey, value: number) => {
    const field = KIND_MEASUREMENT_FIELDS[garment].find((candidate) => candidate.key === key);
    return !field || (value >= field.min && value <= field.max);
  };
  if (!isInRange("length", length) || (garment === "tee" && !isInRange("sleeve", sleeve))) return undefined;
  return {
    kind: garment,
    style: {
      ...DEFAULT_SPEC.style, fit, neckline,
      ...(garment === "dress" && skirt && { skirt }),
      ...(garment === "dress" && sash && { hasSash: true }),
      ...(garment === "tee" && sleeveStyle && { sleeveStyle }),
      ...(garment === "tee" && collar && { collar, ...(closure && { closure }) }),
      ...(garment === "tee" && hem && hem !== "straight" && { hem }),
      ...(garment === "tee" && slits && { hasSideSlits: true }),
      ...(garment === "tee" && pocket && { hasPocket: true }),
      ...(garment === "tee" && cuffs && { hasCuffs: true }),
    },
    measurements: { ...DEFAULT_SPEC.measurements, sleeve: garment === "tee" ? sleeve : DEFAULT_SPEC.measurements.sleeve, length },
    ...partsOf(parts),
  };
}
