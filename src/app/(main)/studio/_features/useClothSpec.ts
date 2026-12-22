"use client";

import { useMemo } from "react";
import type { GarmentSpec } from "@/types/pattern";
import { clothSpecKey } from "./clothSpecKey";

/**
 * The spec the cloth is made from: the design without what is display only (`clothSpecKey`), the same object until something else
 * in it changes, so placing, moving or removing a logo, or changing a belt's look, never starts a drape, a live cloth or a new cache key.
 */
export function useClothSpec(spec: GarmentSpec): GarmentSpec {
  const key = clothSpecKey(spec);
  return useMemo(() => JSON.parse(key) as GarmentSpec, [key]);
}
