import { DEFAULT_SPEC, STYLE_PRESETS } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { FabricId } from "@/types/fabric";
import type { OutfitGarment } from "@/types/outfit";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";
import type { LibraryItem } from "./libraryItemSchema";

/** The cloth a garment put on from the Library starts in, by kind (as the old Underneath pick's trousers and skirt); a deel in wool, one of the cloths it drapes in. */
const FABRIC_OF: Record<GarmentKind, FabricId> = { pants: "denim", skirt: "wool", tee: "jersey", dress: "poplin", jacket: "denim", deel: "wool", vest: "wool" };

/**
 * A Library garment or model as a garment of the outfit (D-65), to be worn with `edited`: a garment of a kind is drafted to the
 * edited garment's body measurements, a model as it is. Avatars and projects are not garments: null.
 */
export function outfitGarmentOf(item: LibraryItem, edited: GarmentSpec): OutfitGarment | null {
  let spec: GarmentSpec | undefined;
  if (item.type === "garment") spec = applyGarmentKind({ ...DEFAULT_SPEC, measurements: { ...edited.measurements, length: DEFAULT_SPEC.measurements.length } }, item.garment);
  if (item.type === "preset") spec = STYLE_PRESETS.find((preset) => preset.slug === item.slug)?.spec;
  return spec ? { spec, fabric: FABRIC_OF[garmentKind(spec)] } : null;
}
