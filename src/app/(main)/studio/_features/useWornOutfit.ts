"use client";

import { useMemo } from "react";
import type { OutfitGarment } from "@/types/outfit";

/** The outfit's garments that are on (D-65: one taken off for now is neither draped nor shown); undefined when none are. */
export function useWornOutfit(outfit: OutfitGarment[] | undefined): OutfitGarment[] | undefined {
  return useMemo(() => {
    const worn = outfit?.filter((garment) => !garment.isHidden);
    return worn?.length ? worn : undefined;
  }, [outfit]);
}
