import type { GarmentSpec } from "@/types/pattern";
import type { Seam } from "@/types/sewing";
import type { Zipper } from "@/types/zipper";

/**
 * A zipper taken out (D-64): its two sides are sewn again as the plain seam it was made from (`zipperOfSeam` the other way), so
 * the garment still holds together. The spec unchanged when there is no such zipper.
 */
export function seamOfZipper(spec: GarmentSpec, id: Zipper["id"]): GarmentSpec {
  const zipper = spec.zippers?.find((one) => one.id === id);
  if (!zipper) return spec;
  const added = spec.seams?.added ?? [];
  let n = 1;
  while (added.some((seam) => seam.id === `user-${n}`)) n++;
  const seam: Seam = { id: `user-${n}`, from: "user", a: [zipper.a], b: [zipper.b] };
  const zippers = spec.zippers!.filter((one) => one !== zipper);
  return { ...spec, seams: { added: [...added, seam], removed: spec.seams?.removed ?? [] }, zippers: zippers.length ? zippers : undefined };
}
