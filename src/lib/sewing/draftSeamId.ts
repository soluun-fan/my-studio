import type { GarmentSeam } from "@/types/garment";

/**
 * A drafted seam's stable id (C5), as `SeamEdits.removed` names it: both sides as piece key and edge name, `front.sideLeft~back.sideLeft`.
 * It stays the same when the piece is re-drafted to other measurements, since keys and edge names do.
 */
export function draftSeamId({ a, b }: GarmentSeam): string {
  return `${a[0]}.${a[1]}~${b[0]}.${b[1]}`;
}
