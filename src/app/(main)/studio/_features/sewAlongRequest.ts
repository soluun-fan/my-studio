import type { DrapeRequest } from "@/types/drape";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";

/**
 * The drape the sew-along plays: the studio's own deel (its measurements and style), in silk and belted with a medium sash so the
 * last step has one to tie, on the studio's mannequin. Nothing the person set is changed in the studio.
 */
export function sewAlongRequest(spec: GarmentSpec, mannequin: MannequinSettings): DrapeRequest {
  return { spec: { ...spec, style: { ...spec.style, hasSash: true, sashWidth: "medium" } }, fabric: "silk", mannequin };
}
