import type { SavedButtons } from "@/types/buttons";
import type { DrapeTrims } from "@/types/drapeTrims";
import type { Zipper } from "@/types/zipper";
import { buttonTrimsOf } from "./buttonTrimsOf";

/**
 * Everything of the garment's trims the drape needs: buttons buttoned through a hole (G1, `buttonTrimsOf`) and zippers zipped at
 * least part of the way (G2); an open zipper holds nothing. Nothing holding gives undefined, so the garment is asked for as before.
 */
export function studioTrimsOf(saved: SavedButtons | null | undefined, zippers: Zipper[] | undefined): DrapeTrims | undefined {
  const buttons = buttonTrimsOf(saved), zipped = zippers?.filter(({ closed }) => closed > 0) ?? [];
  if (!buttons && !zipped.length) return undefined;
  return { ...buttons, ...(zipped.length ? { zippers: zipped } : {}) };
}
