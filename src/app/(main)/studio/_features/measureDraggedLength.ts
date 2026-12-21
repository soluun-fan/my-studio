"use server";

import { z } from "zod";
import type { Measurements } from "@/types/pattern";
import { draggedLengths } from "./draggedLengths";
import { specSchema } from "./specSchema";

const share = z.number().min(-0.5).max(1.5);
const DragInput = z.object({
  spec: specSchema,
  ladder: z.object({ shoulder: share, hipJoint: share, knee: share, ankle: share }).partial(),
  drop: z.union([z.object({ hemY: share }), z.object({ sleeveAt: z.number().min(0).max(2) })]),
});

/**
 * The garment's length or sleeve for a hem line or sleeve end the user let go of on the photo (review card 3), in cm on the
 * wearer's figure. On the server, because the figure is made from the body file on disk. Nothing changed: an empty object.
 */
export async function measureDraggedLength(input: unknown): Promise<{ measurements?: Pick<Measurements, "length" | "sleeve">; error?: string }> {
  const parsed = DragInput.safeParse(input);
  if (!parsed.success) return { error: "Could not read that drag." };
  const { spec, ladder, drop } = parsed.data;
  const measured = draggedLengths(spec, { ladder, arm: [], hemY: null, sleeveAt: null }, drop);
  if (measured === spec) return {};
  return { measurements: { length: measured.measurements.length, sleeve: measured.measurements.sleeve } };
}
