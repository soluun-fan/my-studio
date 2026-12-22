import "server-only";
import type { PhotoReader } from "@/types/ai";
import { decorationsAsk } from "./decorationsAsk";
import { readerChain } from "./readerChain";

/** The decorations readers to try (D-86), in `readerChain`'s order as the photo readers, each asked only for the photo's decorations. */
export function decorationReaders(env: Record<string, string | undefined> = process.env): PhotoReader[] {
  return readerChain(env).map(({ name, ask }) => ({ name, read: (photo, signal) => ask(decorationsAsk(photo), signal) }));
}
