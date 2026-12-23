import "server-only";
import type { PhotoReadings, TeePhotoReading } from "@/types/ai";
import { AI_SETTINGS } from "./aiSettings";
import { askChunks } from "./askChunks";
import { decorationReaders } from "./decorationReaders";
import { extrasAsk } from "./extrasAsk";
import { photoAsk } from "./photoAsk";
import { readChunks } from "./readChunks";
import { readDecorations } from "./readDecorations";
import { readerChain } from "./readerChain";
import { readingOf } from "./readingOf";
import type { EncodedPhoto } from "./readImageField";
import { readTwice } from "./readTwice";
import { settledWithin } from "./settledWithin";
import { withPhotoDecorationsRead } from "./withPhotoDecorationsRead";

/**
 * Reads garment style from a photo with the first reader that answers (Claude → Gemini → Groq → local Ollama), each ask cut into
 * chunks of at most `readerChunkFields` fields asked at once (D-88), as Claude refuses a larger answer grammar. The core reading is
 * asked twice at once: a reader's answer wobbles between runs on hard photos, so the studio asks about each choice the two readings
 * disagree on (`splitReview`); a core chunk no reader answers fails the photo. With only the local model to ask, it is read once:
 * two reads at once share one laptop's GPU and made a photo wait past the route's deadline (2026-12-22). The extras (D-87) and
 * the decorations (D-86) are asked once beside it; their failing never fails the photo: their fields keep their defaults.
 */
export async function analyseTeePhoto(photo: EncodedPhoto, signal?: AbortSignal): Promise<PhotoReadings> {
  const chain = readerChain(), late = new AbortController(), stop = signal ? AbortSignal.any([signal, late.signal]) : late.signal;
  const core = askChunks(photoAsk(photo));
  const decorations = readDecorations(decorationReaders(), photo, stop);
  const extras = readChunks(chain, askChunks(extrasAsk(photo)), false, stop) as Promise<Partial<TeePhotoReading>>;
  const readCore = (cut?: AbortSignal) => readChunks(chain, core, true, cut).then(readingOf);
  try {
    const { first, second } = chain.length === 1 && chain[0].name === "ollama" ? { first: await readCore(signal), second: null } : await readTwice(readCore, signal);
    const [extra, decorated] = await Promise.all([settledWithin(extras, AI_SETTINGS.extrasGraceMs, {}), withPhotoDecorationsRead(first, decorations, () => {})]);
    return { reading: { ...decorated, ...extra }, second: second && { ...second, ...extra } };
  } finally {
    late.abort();
  }
}
