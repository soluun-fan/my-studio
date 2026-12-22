import { GARMENT_KINDS, STYLE_PRESETS } from "@/lib/constants";
import type { OutfitGarment } from "@/types/outfit";
import type { GarmentSpec } from "@/types/pattern";
import type { LibraryItem } from "./libraryItemSchema";
import { outfitGarmentOf } from "./outfitGarmentOf";
import { withLayerAdded } from "./withLayerAdded";

/** As many garments as are worn with the edited one at most (`outfitSchema`). */
const MOST = 3;

/**
 * The garments a link puts on with the garment it opens (`?layers=tee,jacket`: garment kinds or model slugs, D-65), each as the
 * Garments list's add puts it on, in the layer it is usually worn in (a jacket over the tee edited, trousers under it, a second
 * tee over it); undefined when the link names none we know.
 */
export function readLayersParam(value: string | string[] | undefined, edited: GarmentSpec): OutfitGarment[] | undefined {
  if (typeof value !== "string") return undefined;
  const items = value.split(",").slice(0, MOST).flatMap((name): LibraryItem[] => {
    const kind = GARMENT_KINDS.find((each) => each === name);
    if (kind) return [{ type: "garment", garment: kind }];
    const preset = STYLE_PRESETS.find((each) => each.slug === name);
    return preset ? [{ type: "preset", slug: preset.slug }] : [];
  });
  const outfit = items.reduce<OutfitGarment[]>((worn, item) => {
    const garment = outfitGarmentOf(item, edited);
    return garment ? withLayerAdded(worn, edited, garment) : worn;
  }, []);
  return outfit.length ? outfit : undefined;
}
