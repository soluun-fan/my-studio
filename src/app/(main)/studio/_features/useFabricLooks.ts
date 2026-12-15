"use client";

import { useState } from "react";
import type { FabricId, FabricLook, FabricLooks } from "@/types/fabric";

/** Each fabric's look as set in the Property Editor (render only): kept per fabric, as CLO keeps a material with its fabric. */
export function useFabricLooks() {
  const [looks, setLooks] = useState<FabricLooks>({});
  const setLook = (fabric: FabricId, key: keyof FabricLook, value: number) => setLooks((current) => ({ ...current, [fabric]: { ...current[fabric], [key]: value } }));
  /** The fabric back to its preset's look. */
  const resetLook = (fabric: FabricId) => setLooks((current) => {
    const next = { ...current };
    delete next[fabric];
    return next;
  });
  return { looks, setLook, resetLook, restoreLooks: setLooks };
}
