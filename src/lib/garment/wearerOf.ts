import { VIEWER } from "@/lib/constants";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { MannequinSettings } from "@/types/garment3d";
import type { MannequinRequest } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";

/** About how far (cm) the waist lies below the neck point: skirts and trousers are measured from there. */
const NECK_TO_WAIST = 42;
/** A dress form ends at the thighs at the latest, however long the garment. */
const LONGEST_FORM = 75;

/** The mannequin a garment is put on. Trousers need legs, so they always go on a whole body. */
export function wearerOf({ measurements, ...spec }: GarmentSpec, settings: MannequinSettings): MannequinRequest {
  const kind = garmentKind({ measurements, ...spec });
  const reach = Math.min(measurements.length + (kind === "skirt" || kind === "pants" ? NECK_TO_WAIST : 0), VIEWER.neckY * 100);
  const mannequin: MannequinSettings = kind === "pants" ? { ...settings, kind: "body", display: settings.display === "none" ? "none" : "full" } : settings;
  return { mannequin, measurements: { ...measurements, length: mannequin.kind === "form" && kind !== "tee" ? Math.min(reach, LONGEST_FORM) : reach } };
}
