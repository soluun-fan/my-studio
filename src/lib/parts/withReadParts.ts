import type { TeePhotoReading } from "@/types/ai";
import type { GarmentSpec } from "@/types/pattern";
import { readingToParts } from "./readingToParts";
import { withWholeLength } from "./withWholeLength";

/** A garment read from a photo with the sewn-on parts seen on it. The lengths read were the whole garment's, so it stops short by what hangs below. Unchanged when none was seen. */
export function withReadParts(spec: GarmentSpec, { parts = [] }: Pick<TeePhotoReading, "parts">): GarmentSpec {
  const addedParts = readingToParts(parts, spec);
  if (!addedParts.length) return spec;
  const { length, sleeve } = spec.measurements;
  const cut = withWholeLength({ ...spec, addedParts }, "length", length);
  return addedParts.some(({ on }) => on === "sleeveHem") ? withWholeLength(cut, "sleeve", sleeve) : cut;
}
