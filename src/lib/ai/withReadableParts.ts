import { addedPartsReadingSchema } from "./schema/addedPartsReadingSchema";

/**
 * A reader's raw answer with only the sewn-on parts it named in the agreed words. Groq and Ollama may stray from the schema, and one odd
 * part must not cost the whole reading. Everything else is left for `teePhotoReadingSchema` to judge.
 */
export function withReadableParts(answer: unknown): unknown {
  if (!answer || typeof answer !== "object" || !("parts" in answer)) return answer;
  const { parts, ...rest } = answer;
  return { ...rest, parts: Array.isArray(parts) ? parts.filter((part) => addedPartsReadingSchema.safeParse([part]).success).slice(0, 4) : undefined };
}
