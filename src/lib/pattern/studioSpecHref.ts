import type { PhotoLook } from "@/types/fabric";
import type { GarmentSpec } from "@/types/pattern";
import { garmentKind } from "./garmentKind";

/**
 * Studio link that opens with this garment's kind, style and length (read back by the studio's `readSpecParams`), and with a
 * photo's fabric and colours when given (`readLookParams`). `hasPhoto`: the photo waits in this tab's storage, to be shown beside it.
 */
export function studioSpecHref(spec: GarmentSpec, look?: PhotoLook, hasPhoto = false): string {
  const params = new URLSearchParams({
    garment: garmentKind(spec),
    fit: spec.style.fit,
    neckline: spec.style.neckline,
    sleeve: String(spec.measurements.sleeve),
    length: String(spec.measurements.length),
  });
  if (look) {
    params.set("fabric", look.fabric);
    params.set("print", look.print);
    if (look.fabricHex) params.set("hex", look.fabricHex);
    if (look.printHex) params.set("printHex", look.printHex);
  }
  if (hasPhoto) params.set("photo", "1");
  return `/studio?${params.toString()}`;
}
