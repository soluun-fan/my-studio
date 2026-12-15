"use client";

import { useState } from "react";
import type { FabricId, FabricPhysics, FabricTuning } from "@/types/fabric";

/**
 * The fabric's physical properties as edited in the Property Editor. Edits belong to the fabric they were made on: choosing
 * another preset starts from that preset's own values.
 */
export function useFabricTuning(material: FabricId) {
  const [edited, setEdited] = useState<{ material: FabricId; tuning: FabricTuning } | null>(null);
  const tuning = edited?.material === material ? edited.tuning : undefined;
  const setProperty = (key: keyof FabricPhysics, value: number) => setEdited({ material, tuning: { ...tuning, [key]: value } });
  const reset = () => setEdited(null);
  return { tuning, setProperty, reset };
}
