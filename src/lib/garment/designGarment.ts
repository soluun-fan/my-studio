import { garmentKind } from "@/lib/pattern/garmentKind";
import type { GarmentDesign } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { deelDesign } from "./deelDesign";
import { pantsDesign } from "./pantsDesign";
import { skirtDesign } from "./skirtDesign";
import { topDesign } from "./topDesign";
import { ruffleTopDesign } from "./ruffleTopDesign";

/** How the drafted pattern is cut, sewn and put on the mannequin. A new kind of garment needs only a design of its own here. */
export function designGarment(spec: GarmentSpec, pattern: DraftedPattern, mannequin: Mannequin, construction?: "ruffle"): GarmentDesign {
  if (construction === "ruffle") return ruffleTopDesign(spec, mannequin);
  switch (garmentKind(spec)) {
    case "skirt": return skirtDesign(spec, pattern, mannequin);
    case "pants": return pantsDesign(spec, pattern, mannequin);
    case "deel": return deelDesign(spec, mannequin);
    default: return topDesign(spec, pattern, mannequin);
  }
}
