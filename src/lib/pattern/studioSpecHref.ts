import type { GarmentSpec } from "@/types/pattern";

/** Studio link that opens with this tee's style and lengths (read back by the studio's `readSpecParams`). */
export function studioSpecHref(spec: GarmentSpec): string {
  const params = new URLSearchParams({
    fit: spec.style.fit,
    neckline: spec.style.neckline,
    sleeve: String(spec.measurements.sleeve),
    length: String(spec.measurements.length),
  });
  return `/studio?${params.toString()}`;
}
