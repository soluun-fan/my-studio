"use client";

import { useEffect, useRef, useState } from "react";
import { SAVED_DESIGN } from "@/lib/constants";
import type { GarmentSpec } from "@/types/pattern";
import { readSavedDesign } from "./readSavedDesign";
import type { SavedDesign } from "./savedDesignSchema";
import { writeSavedDesign } from "./writeSavedDesign";

export type SaveStatus = "idle" | "saved" | "error";

type AutosaveOptions = {
  spec: GarmentSpec;
  /** The colour picked by hand; null while each fabric keeps its own. */
  fabricHex: string | null;
  /** False when the page opened with a preset (?model=…): the chosen model wins over the saved design. */
  shouldRestore: boolean;
  onRestore: (design: SavedDesign) => void;
};

/**
 * Keeps the tee design in this browser: restores it once after the page loads (storage is not readable during
 * server rendering), then saves every change after a short pause. The restore effect runs first, so the first
 * pending save is replaced by the restored design before it is written.
 */
export function useDesignAutosave({ spec, fabricHex, shouldRestore, onRestore }: AutosaveOptions) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const hasRestored = useRef(false);

  useEffect(() => {
    if (hasRestored.current) return;
    hasRestored.current = true;
    const saved = shouldRestore ? readSavedDesign() : null;
    if (saved) onRestore(saved);
  }, [shouldRestore, onRestore]);

  useEffect(() => {
    const timer = window.setTimeout(() => setStatus(writeSavedDesign({ spec, fabricHex }) ? "saved" : "error"), SAVED_DESIGN.delayMs);
    return () => window.clearTimeout(timer);
  }, [spec, fabricHex]);

  return status;
}
