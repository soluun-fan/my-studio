import { VIEWER } from "@/lib/constants";
import { wearerOf } from "@/lib/garment/wearerOf";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { MannequinKind, ViewerFrame } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";

/** A close-up looks at the cloth this share of the way down the garment. */
const DETAIL_AT = { tee: 0.33, dress: 0.22, skirt: 0.3, pants: 0.2, deel: 0.2, jacket: 0.33 };

/** What is shown above a garment (m): a body's head or a form's neck; above a waist, enough of the body to see where it sits. */
const HEADROOM = { body: 0.3, form: 0.11, waist: 0.13 };
/** How wide (m) a garment is with the arms it is worn on. */
const WIDTH = { tee: 0.92, dress: 0.92, skirt: 0.8, pants: 0.8, deel: 0.92, jacket: 0.96 };

/** What the camera frames: the height (world m) of a garment's top, bottom and the patch shown in the close-up, and what goes with it on this mannequin. */
export function garmentFrame(spec: GarmentSpec, mannequin: MannequinKind = "form"): ViewerFrame {
  const kind = garmentKind(spec);
  const reach = wearerOf(spec, { kind: "body", gender: "female", display: "full", pose: "relaxed" }).measurements.length / 100;
  const bottomY = VIEWER.neckY - reach;
  const hangsFromNeck = kind === "tee" || kind === "dress" || kind === "deel" || kind === "jacket";
  const topY = hangsFromNeck ? VIEWER.neckY : bottomY + spec.measurements.length / 100;
  return { topY, bottomY, detailY: topY - (topY - bottomY) * DETAIL_AT[kind], headroom: HEADROOM[hangsFromNeck ? mannequin : "waist"], width: WIDTH[kind] };
}
