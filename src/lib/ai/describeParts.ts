import "server-only";
import type { AskReader, TeePhotoReading } from "@/types/ai";
import { DESCRIBE_PARTS_PROMPT } from "./describePartsPrompt";
import { firstAnswer } from "./firstAnswer";
import { readerChain } from "./readerChain";
import { describedPartsSchema } from "./schema/describedPartsSchema";
import { withReadableParts } from "./withReadableParts";

type ReadPart = NonNullable<TeePhotoReading["parts"]>[number];

/**
 * The parts someone described in words (D-67), as the photo reader names them: asked of the same readers, in the same order, as a
 * photo (`readerChain`). Parts in other words than the agreed ones are dropped, not the whole answer. Throws an `AiError` when no reader answers.
 */
export async function describeParts(text: string, signal?: AbortSignal, readers: AskReader[] = readerChain()): Promise<ReadPart[]> {
  const ask = { system: DESCRIBE_PARTS_PROMPT, text: `Parts to add: ${text}`, schema: describedPartsSchema };
  const check = (raw: unknown) => { const answer = describedPartsSchema.safeParse(withReadableParts(raw)); return answer.success ? answer.data.parts ?? [] : null; };
  return firstAnswer(readers.map((reader) => (stop?: AbortSignal) => reader.ask(ask, stop)), check, signal);
}
