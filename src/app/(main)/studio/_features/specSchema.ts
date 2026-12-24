import { z } from "zod";
import { GARMENT_KINDS } from "@/lib/constants";
import { deelInputSchema } from "@/lib/deel/deelInputSchema";
import { arrangementSchema } from "@/lib/garment/arrangementSchema";
import { allowancesSchema } from "@/lib/pattern/allowancesSchema";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { pieceParticlesSchema } from "@/lib/pattern/pieceParticlesSchema";
import { pieceScalesSchema } from "@/lib/pattern/pieceScalesSchema";
import { addedPartsSchema } from "@/lib/pattern/addedPartsSchema";
import { freePiecesSchema } from "@/lib/pattern/freePiecesSchema";
import { zipperSchema } from "@/lib/trims/zipperSchema";
import { outlineEditsSchema } from "@/lib/pattern/outlineEditsSchema";
import { seamEditsSchema } from "@/lib/sewing/seamEditsSchema";
import { internalLinesSchema } from "@/lib/pattern/internalLinesSchema";
import { pointMovesSchema } from "@/lib/pattern/pointMovesSchema";
import { styleSchema } from "@/lib/pattern/styleSchema";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import type { GarmentSpec } from "@/types/pattern";
import { measurementsSchema } from "./measurementsSchema";

/** A garment the studio can draft: its own choices, every measurement within the sliders' ranges for that kind of garment. */
export const specSchema: z.ZodType<GarmentSpec> = z.object({
  kind: z.enum(GARMENT_KINDS).optional(),
  deel: deelInputSchema.optional(),
  measurements: measurementsSchema.extend({ length: z.number() }),
  style: styleSchema,
  pointMoves: pointMovesSchema.optional(),
  pieceScales: pieceScalesSchema.optional(),
  pieceParticles: pieceParticlesSchema.optional(),
  outlineEdits: outlineEditsSchema.optional(),
  freePieces: freePiecesSchema.optional(),
  addedParts: addedPartsSchema.optional(),
  isDrawnOnly: z.boolean().optional(),
  allowances: allowancesSchema.optional(),
  seams: seamEditsSchema.optional(),
  zippers: z.array(zipperSchema).max(12).optional(),
  internalLines: internalLinesSchema.optional(),
  arrangement: arrangementSchema.optional(),
})
  // An unmeasured хантааз shoulder (D-106) is the chart's, so it passes.
  .refine((spec) => KIND_MEASUREMENT_FIELDS[garmentKind(spec)].every(({ key, min, max }) => { const value = spec.measurements[key]; return value === undefined || (value >= min && value <= max); }));
