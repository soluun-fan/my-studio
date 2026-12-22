"use client";

import { useMemo } from "react";
import type { GarmentSpec } from "@/types/pattern";

/**
 * The spec the cloth is made from: the design without its graphics (F4) and print plan (D-72), display only,, the same object until something else in it
 * changes, so placing, moving or removing a logo never starts a drape, a live cloth or a new cache key.
 */
export function useClothSpec(spec: GarmentSpec): GarmentSpec {
  // JSON leaves an undefined field out: the key is the spec as if it had no graphics.
  const key = JSON.stringify({ ...spec, graphics: undefined, prints: undefined });
  return useMemo(() => JSON.parse(key) as GarmentSpec, [key]);
}
