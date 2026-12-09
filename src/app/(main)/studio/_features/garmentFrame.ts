import { VIEWER } from "@/lib/constants";
import { wearerOf } from "@/lib/garment/wearerOf";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { ViewerFrame } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";

/** A close-up looks at the cloth this share of the way down the garment. */
const DETAIL_AT = { tee: 0.33, dress: 0.22, skirt: 0.3, pants: 0.2, deel: 0.2 };

/** What the camera frames: the height (world m) of a garment's top, bottom and the patch shown in the close-up. */
export function garmentFrame(spec: GarmentSpec): ViewerFrame {
  const kind = garmentKind(spec);
  const reach = wearerOf(spec, { kind: "body", gender: "female", display: "full", pose: "relaxed" }).measurements.length / 100;
  const bottomY = VIEWER.neckY - reach;
  const topY = kind === "tee" || kind === "dress" || kind === "deel" ? VIEWER.neckY : bottomY + spec.measurements.length / 100;
  return { topY, bottomY, detailY: topY - (topY - bottomY) * DETAIL_AT[kind] };
}
