"use client";

import { useState } from "react";
import type { GarmentKind } from "@/types/pattern";

const DEEL_URL = "/studio?garment=deel";

/**
 * Whether the studio shows the deel (its own engine) or a GarmentSpec garment. Picking the deel keeps the tee's state,
 * so switching back loses nothing; the address follows the choice so a reload opens the same garment.
 */
export function useStudioGarment(initialGarment: "deel" | undefined, setKind: (kind: GarmentKind) => void) {
  const [isDeel, setIsDeel] = useState(initialGarment === "deel");

  const chooseGarment = (garment: GarmentKind) => {
    if (garment === "deel") {
      if (!isDeel) window.history.replaceState(null, "", DEEL_URL);
      setIsDeel(true);
      return;
    }
    setKind(garment);
    if (isDeel) window.history.replaceState(null, "", "/studio");
    setIsDeel(false);
  };

  return { isDeel, chooseGarment };
}
