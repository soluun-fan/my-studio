"use client";

import { useState } from "react";
import type { FabricId, FabricLook, FabricLooks, FabricUpload } from "@/types/fabric";

/** Each fabric's look as set in the Property Editor (render only): kept per fabric, as CLO keeps a material with its fabric. */
export function useFabricLooks() {
  const [looks, setLooks] = useState<FabricLooks>({});
  const setLook = (fabric: FabricId, key: keyof FabricLook, value: number) => setLooks((current) => ({ ...current, [fabric]: { ...current[fabric], [key]: value } }));
  /** A picture uploaded for the fabric (F2), or none: its own weave again. */
  const setUpload = (fabric: FabricId, upload: FabricUpload | undefined) => setLooks((current) => {
    const look = { ...current[fabric], upload }, next = { ...current, [fabric]: look };
    if (!upload) delete look.upload;
    // Nothing left changed: the fabric looks as its preset again.
    if (Object.keys(look).length === 0) delete next[fabric];
    return next;
  });
  /** The fabric back to its preset's look. */
  const resetLook = (fabric: FabricId) => setLooks((current) => {
    const next = { ...current };
    delete next[fabric];
    return next;
  });
  return { looks, setLook, setUpload, resetLook, restoreLooks: setLooks };
}
