import type { DrapeTrims } from "@/types/drapeTrims";
import type { Zipper } from "@/types/zipper";

/**
 * Everything of the garment's trims the drape needs: zippers zipped at least part of the way (G2); an open zipper holds nothing.
 * Nothing holding gives undefined, so the garment is asked for as before.
 */
export function studioTrimsOf(zippers: Zipper[] | undefined): DrapeTrims | undefined {
  const zipped = zippers?.filter(({ closed }) => closed > 0) ?? [];
  return zipped.length ? { zippers: zipped } : undefined;
}
