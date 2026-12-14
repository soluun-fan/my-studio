import type { GarmentSpec } from "@/types/pattern";
import { garmentKind } from "./garmentKind";

/** Studio link that opens with this garment's kind, style and length (read back by the studio's `readSpecParams`). */
export function studioSpecHref(spec: GarmentSpec): string {
  const params = new URLSearchParams({
    garment: garmentKind(spec),
    fit: spec.style.fit,
    neckline: spec.style.neckline,
    sleeve: String(spec.measurements.sleeve),
    length: String(spec.measurements.length),
  });
  return `/studio?${params.toString()}`;
}
