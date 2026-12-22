import "server-only";
import type { PhotoReader } from "@/types/ai";
import { extrasAsk } from "./extrasAsk";
import { readerChain } from "./readerChain";

/** The extras readers to try (D-87), in `readerChain`'s order as the photo readers, each asked only for the reading's extra fields. */
export function extrasReaders(env: Record<string, string | undefined> = process.env): PhotoReader[] {
  return readerChain(env).map(({ name, ask }) => ({ name, read: (photo, signal) => ask(extrasAsk(photo), signal) }));
}
