"use client";

import { useMemo } from "react";
import type { GarmentSpec } from "@/types/pattern";

/**
 * The spec the cloth is made from: the design without its graphics (F4), print plan (D-72) and trim looks (D-77: the edging's width,
 * a buckled, plated, corded or corset belt, D-87: where a sash is tied), display only, the same object until something else in it
 * changes, so placing, moving or removing a logo never starts a drape, a live cloth or a new cache key.
 */
export function useClothSpec(spec: GarmentSpec): GarmentSpec {
  // JSON leaves an undefined field out: the key is the spec as if it had no graphics.
  const key = JSON.stringify({ ...spec, graphics: undefined, prints: undefined, style: { ...spec.style, deelTrimWidth: undefined, beltKind: undefined, beltTie: undefined } });
  return useMemo(() => JSON.parse(key) as GarmentSpec, [key]);
}
