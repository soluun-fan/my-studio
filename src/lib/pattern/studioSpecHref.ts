import type { PhotoLook } from "@/types/fabric";
import type { GarmentSpec } from "@/types/pattern";
import type { UndraftedDetail } from "@/types/ai";
import type { HemPosition } from "@/types/photo";
import { garmentKind } from "./garmentKind";

/**
 * Studio link that opens with this garment's kind, style and length (read back by the studio's `readSpecParams`), and with a
 * photo's fabric and colours when given (`readLookParams`). A deel link names only the garment: the deel has its own form.
 * `hasPhoto`: the photo waits in this tab's storage, to be shown beside it. `details`: what the photo showed that Uran does not draft.
 * `hem`: where the photo showed the hem on the body, which the studio turns into the length on the wearer's figure.
 */
export function studioSpecHref(spec: GarmentSpec, look?: PhotoLook, hasPhoto = false, details: readonly UndraftedDetail[] = [], hem: HemPosition | null = null): string {
  const garment = garmentKind(spec);
  const params = new URLSearchParams({ garment });
  if (garment !== "deel") {
    params.set("fit", spec.style.fit);
    params.set("neckline", spec.style.neckline);
    params.set("sleeve", String(spec.measurements.sleeve));
    params.set("length", String(spec.measurements.length));
  }
  if (look) {
    params.set("fabric", look.fabric);
    params.set("print", look.print);
    if (look.fabricHex) params.set("hex", look.fabricHex);
    if (look.printHex) params.set("printHex", look.printHex);
  }
  if (hasPhoto) params.set("photo", "1");
  if (details.length) params.set("details", details.join(","));
  if (hem) {
    params.set("hemRung", hem.isFloor ? "floor" : hem.rung);
    params.set("hemShare", hem.share.toFixed(3));
  }
  return `/studio?${params.toString()}`;
}
