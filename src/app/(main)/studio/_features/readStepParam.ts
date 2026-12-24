import { z } from "zod";
import { STUDIO_STEPS, type StudioStep } from "./studioSteps";

/** The steps before D-103 had a Fabric step: its fabric type is on Style now, so a stored or linked `fabric` opens Style. */
const stepSchema = z.preprocess((value) => (value === "fabric" ? "style" : value), z.enum(STUDIO_STEPS));

/** A step named in a link (`?step=sew`) or kept in storage, or null when it names none of the five. */
export function readStepParam(value: unknown): StudioStep | null {
  const found = stepSchema.safeParse(value);
  return found.success ? found.data : null;
}
