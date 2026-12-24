import { z } from "zod";
import { arrangementSchema } from "@/lib/garment/arrangementSchema";
import { graphicsSchema } from "@/lib/graphics/graphicsSchema";
import { printPlanSchema } from "@/lib/prints/printPlanSchema";
import { FABRIC_PRINTS } from "@/lib/cloth/fabricPrints";
import { COLOURWAYS_MAX, GARMENT_KINDS } from "@/lib/constants";
import { styleSchema } from "@/lib/pattern/styleSchema";
import { deelInputSchema } from "@/lib/deel/deelInputSchema";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import { pieceParticlesSchema } from "@/lib/pattern/pieceParticlesSchema";
import { pieceScalesSchema } from "@/lib/pattern/pieceScalesSchema";
import { addedPartsSchema } from "@/lib/pattern/addedPartsSchema";
import { freePiecesSchema } from "@/lib/pattern/freePiecesSchema";
import { seamEditsSchema } from "@/lib/sewing/seamEditsSchema";
import { internalLinesSchema } from "@/lib/pattern/internalLinesSchema";
import { outlineEditsSchema } from "@/lib/pattern/outlineEditsSchema";
import { pointMovesSchema } from "@/lib/pattern/pointMovesSchema";
import type { MeasurementKey } from "@/types/pattern";

/** A measurement inside the same range the sliders allow, so a stale or edited save can never break drafting. */
const measurement = (key: MeasurementKey) => {
  // Widest range any garment the studio saves allows for this measurement.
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
    // A garment the studio no longer drafts opens as a tee.
    kind: z.enum(GARMENT_KINDS).optional().catch(undefined),
    deel: deelInputSchema.optional().catch(undefined),
    measurements: z.object({
      chest: measurement("chest"),
      waist: measurement("waist"),
      hip: measurement("hip"),
      length: measurement("length"),
      sleeve: measurement("sleeve"),
      shoulder: measurement("shoulder").optional(),
    }),
    style: styleSchema,
    // Points moved by hand; a save whose moves no longer read opens as drafted.
    pointMoves: pointMovesSchema.optional().catch(undefined),
    pieceScales: pieceScalesSchema.optional().catch(undefined),
    pieceParticles: pieceParticlesSchema.optional().catch(undefined),
    outlineEdits: outlineEditsSchema.optional().catch(undefined),
    freePieces: freePiecesSchema.optional().catch(undefined),
    addedParts: addedPartsSchema.optional().catch(undefined),
    isDrawnOnly: z.boolean().optional().catch(undefined),
    seams: seamEditsSchema.optional().catch(undefined),
    internalLines: internalLinesSchema.optional().catch(undefined),
    arrangement: arrangementSchema.optional().catch(undefined),
    graphics: graphicsSchema.optional().catch(undefined),
    prints: printPlanSchema.optional().catch(undefined),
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
