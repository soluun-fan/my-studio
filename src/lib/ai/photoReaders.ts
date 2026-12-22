import "server-only";
import type { PhotoReader } from "@/types/ai";
import { photoAsk } from "./photoAsk";
import { readerChain } from "./readerChain";

/** The photo readers to try, in `readerChain`'s order (Claude, Gemini, Groq, each only with its key, then the local Ollama), each asked about the photo. */
export function photoReaders(env: Record<string, string | undefined> = process.env): PhotoReader[] {
  return readerChain(env).map(({ name, ask }) => ({ name, read: (photo, signal) => ask(photoAsk(photo), signal) }));
}
