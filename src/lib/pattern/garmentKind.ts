import type { GarmentKind, GarmentSpec } from "@/types/pattern";

/** The garment a spec describes; specs saved before garments existed have no kind and are tees. */
export function garmentKind(spec: GarmentSpec): GarmentKind {
  return spec.kind ?? "tee";
}
