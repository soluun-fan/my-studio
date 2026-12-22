import "server-only";
import type { PhotoReader } from "@/types/ai";
import { garmentTypeAsk } from "./garmentTypeAsk";
import { readerChain } from "./readerChain";

/** The garment-type readers to try (D-88), in `readerChain`'s order as the photo readers, each asked only for the garment's everyday name. */
export function garmentTypeReaders(env: Record<string, string | undefined> = process.env): PhotoReader[] {
  return readerChain(env).map(({ name, ask }) => ({ name, read: (photo, signal) => ask(garmentTypeAsk(photo), signal) }));
}
