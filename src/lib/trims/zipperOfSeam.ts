import type { GarmentSpec } from "@/types/pattern";
import type { Zipper } from "@/types/zipper";

/** Most zippers a garment may have, as the drape request allows. */
const MOST_ZIPPERS = 12;

/**
 * A seam sewn by hand turned into a zipper (G2, ready-made): the seam goes and a zipper takes its two sides, zipped all the way
 * up, so it holds as the seam did until it is opened. Only a seam with one span a side can be (a zipper runs along two edges).
 * Undefined when the seam is not there, has more spans, or the garment has all the zippers it may.
 */
export function zipperOfSeam(spec: GarmentSpec, seamId: string): GarmentSpec | undefined {
  const seam = spec.seams?.added.find(({ id }) => id === seamId);
  const zippers = spec.zippers ?? [];
  if (!spec.seams || !seam || seam.a.length !== 1 || seam.b.length !== 1 || zippers.length >= MOST_ZIPPERS) return undefined;
  const next = Math.max(0, ...zippers.map(({ id }) => Number(id.slice("zipper-".length)))) + 1;
  const zipper: Zipper = { id: `zipper-${next}`, a: seam.a[0], b: seam.b[0], closed: 1 };
  return { ...spec, seams: { ...spec.seams, added: spec.seams.added.filter((one) => one !== seam) }, zippers: [...zippers, zipper] };
}
