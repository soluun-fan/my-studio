"use client";

import { useMemo, useState } from "react";
import { UNDER_GARMENTS } from "@/lib/garment/underGarments";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { UnderKind } from "@/types/drape";
import type { OutfitGarment } from "@/types/outfit";
import type { GarmentSpec } from "@/types/pattern";
import { lowerOutfitGarment } from "./lowerOutfitGarment";
import { outfitLowerOf } from "./outfitLowerOf";

/** The outfit's setters the picker uses on a garment a photo put on below the top. */
export type UnderOutfit = { put: (index: number, garment: OutfitGarment) => void; setHidden: (index: number, isHidden: boolean) => void };
type UnderChoice = { spec: GarmentSpec; construction?: "ruffle"; dressed?: OutfitGarment[]; worn?: OutfitGarment[]; onOutfit?: UnderOutfit };

/**
 * The 3D Underneath picker's state (one control for what a top is worn over): under a tee with no outfit, the old pick (trousers or a
 * skirt drafted from the tee, `under`); when the outfit is the one garment a photo showed below a tee or jacket, that garment:
 * "nothing" takes it off for now (kept, so it can be put back), another kind puts that on in its colour.
 */
export function useUnderChoice({ spec, construction, dressed, worn, onOutfit }: UnderChoice) {
  const [underKind, setUnderKind] = useState<UnderKind | null>(null);
  const kind = garmentKind(spec), lower = onOutfit ? outfitLowerOf(dressed) : null;
  const isTop = kind === "tee" && !construction && !worn?.length;
  const under = useMemo(() => (isTop && underKind ? { spec: applyGarmentKind(spec, underKind), fabric: UNDER_GARMENTS[underKind].fabric } : undefined), [isTop, underKind, spec]);
  if (lower && onOutfit && (kind === "tee" || kind === "jacket") && !construction) {
    const pick = (value: UnderKind | null) => {
      if (!value) return onOutfit.setHidden(0, true);
      if (value === lower.kind) return onOutfit.setHidden(0, false);
      const { hex } = lower.garment;
      onOutfit.put(0, lowerOutfitGarment({ kind: value === "skirt" ? "skirt" : "jeans", fit: "regular", length: value === "skirt" ? "medium" : "long", ...(hex && { hex }) }, spec));
    };
    return { under: undefined, isPicker: true, value: lower.garment.isHidden ? null : lower.kind, pick };
  }
  return { under, isPicker: isTop, value: underKind, pick: setUnderKind };
}
