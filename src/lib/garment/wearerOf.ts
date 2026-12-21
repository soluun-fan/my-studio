import { LONGEST_FORM_CM, NECK_TO_WAIST_CM, VIEWER } from "@/lib/constants";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { MannequinSettings } from "@/types/garment3d";
import type { MannequinRequest } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";

/**
 * The mannequin a garment is put on. Trousers need legs, so they always go on a whole body. An avatar with girths of its own keeps
 * them whatever size the garment is drafted in; the garment decides only how far down the mannequin is needed (and, with a hood, the head).
 */
export function wearerOf({ measurements, ...spec }: GarmentSpec, settings: MannequinSettings): MannequinRequest {
  const kind = garmentKind({ measurements, ...spec });
  const reach = Math.min(measurements.length + (kind === "skirt" || kind === "pants" ? NECK_TO_WAIST_CM : 0), VIEWER.neckY * 100);
  const mannequin: MannequinSettings = kind === "pants" ? { ...settings, kind: "body", display: settings.display === "none" ? "none" : "full" } : settings;
  const { girths } = settings;
  const body = girths ? { ...measurements, chest: girths.bust, waist: girths.waist, hip: girths.hip } : measurements;
  // A hooded tee (D-58) or jacket (D-60) needs the head in what cloth meets; every other garment's request is left exactly as it was.
  const hood = (kind === "tee" || kind === "jacket") && spec.style.collar === "hood" ? { hasHood: true as const } : {};
  return { mannequin, measurements: { ...body, length: mannequin.kind === "form" && kind !== "tee" ? Math.min(reach, LONGEST_FORM_CM) : reach }, ...hood };
}
