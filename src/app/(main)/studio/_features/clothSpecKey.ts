import type { GarmentSpec } from "@/types/pattern";

/**
 * The design as the cloth is made from it, as text: without its graphics (F4), print plan (D-72) and trim looks (D-77: the edging's
 * width, a buckled, plated, corded or corset belt; D-87: where a sash is tied), which are display only. JSON leaves an undefined
 * field out, so the key is the spec as if it had none of them.
 */
export function clothSpecKey(spec: GarmentSpec): string {
  return JSON.stringify({ ...spec, graphics: undefined, prints: undefined, style: { ...spec.style, deelTrimWidth: undefined, beltKind: undefined, beltTie: undefined } });
}
