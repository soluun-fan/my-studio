import { z } from "zod";
import type { ReaderAsk } from "@/types/ai";
import { AI_SETTINGS } from "./aiSettings";

/** A field without its default, so a chunk's answer must give it and a reader that answers something else passes to the next. */
const asked = (field: z.ZodType) => (field instanceof z.ZodCatch ? (field.unwrap() as z.ZodType) : field);

/**
 * An ask cut into asks of at most `size` top-level fields each (D-88), as even as they go, in the schema's order, every one with the same instructions:
 * Claude refuses an answer grammar that is too large, and the size grows with the fields asked. A schema that is not an object is
 * asked whole.
 */
export function askChunks(ask: ReaderAsk, size: number = AI_SETTINGS.readerChunkFields): ReaderAsk[] {
  if (!(ask.schema instanceof z.ZodObject)) return [ask];
  const fields = Object.entries(ask.schema.shape as Record<string, z.ZodType>);
  // Chunks as even as they go (18 fields: 9 and 9, not 10 and 8), each at most `size`.
  const each = Math.ceil(fields.length / Math.max(1, Math.ceil(fields.length / size)));
  const chunks: ReaderAsk[] = [];
  for (let start = 0; start < fields.length; start += each) {
    const shape = Object.fromEntries(fields.slice(start, start + each).map(([name, field]) => [name, asked(field)]));
    chunks.push({ ...ask, schema: z.object(shape) });
  }
  return chunks;
}
