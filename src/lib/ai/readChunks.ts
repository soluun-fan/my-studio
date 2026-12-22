import "server-only";
import type { AskReader, ReaderAsk } from "@/types/ai";
import { firstAnswer } from "./firstAnswer";
import { withReadableParts } from "./withReadableParts";

type Answer = Record<string, unknown>;

/** One chunk from the first reader whose answer its schema takes (`firstAnswer`); an odd sewn-on part is dropped, not the answer. */
function readChunk(chain: readonly AskReader[], ask: ReaderAsk, signal?: AbortSignal): Promise<Answer> {
  const check = (raw: unknown) => { const read = ask.schema.safeParse(withReadableParts(raw)); return read.success ? (read.data as Answer) : null; };
  return firstAnswer(chain.map((reader) => (stop?: AbortSignal) => reader.ask(ask, stop)), check, signal);
}

/**
 * The chunks of one ask (`askChunks`, D-88) asked at once, each down the reader chain on its own, their answers joined. When
 * `isNeeded` (the core reading), a chunk every reader fails throws its most useful error, as one whole ask did; otherwise (the
 * extras) that chunk is only left out, and its fields keep their defaults.
 */
export async function readChunks(chain: readonly AskReader[], asks: readonly ReaderAsk[], isNeeded: boolean, signal?: AbortSignal): Promise<Answer> {
  const answers = await Promise.all(asks.map((ask) => (isNeeded ? readChunk(chain, ask, signal) : readChunk(chain, ask, signal).catch(() => ({})))));
  return Object.assign({}, ...answers) as Answer;
}
