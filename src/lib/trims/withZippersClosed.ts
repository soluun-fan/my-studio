import type { GarmentSpec } from "@/types/pattern";

/** Every zipper of the garment zipped all the way up (`isClosed`) or opened all the way (G2's open / closed). */
export function withZippersClosed(spec: GarmentSpec, isClosed: boolean): GarmentSpec {
  if (!spec.zippers?.length) return spec;
  return { ...spec, zippers: spec.zippers.map((zipper) => ({ ...zipper, closed: isClosed ? 1 : 0 })) };
}
