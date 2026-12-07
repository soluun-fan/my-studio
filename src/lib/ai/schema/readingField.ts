import { z } from "zod";

/**
 * One feature read from a photo (SPEC §6.1 `Field<T>`): the value plus how sure the AI is.
 * `guessed` means the feature was not visible (e.g. the closure on a front-only photo).
 * Confidence is three levels rather than a 0..1 number (decision D-25).
 */
export function readingField<Value extends z.ZodType>(value: Value) {
  return z.object({
    value,
    confidence: z.enum(["high", "medium", "low"]),
    source: z.enum(["detected", "guessed"]),
  });
}
