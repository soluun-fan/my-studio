"use client";

import { useEffect, useRef, useState } from "react";
import { SAVED_DESIGN } from "@/lib/constants";
import type { FabricId } from "@/types/fabric";
import type { OutfitGarment } from "@/types/outfit";
import { outfitSchema } from "./outfitSchema";

const NONE: OutfitGarment[] = [];

/**
 * The outfit (plan D12): garments worn under the one being edited, innermost first. Change a layer's
 * fabric, move it in or out a layer, take it off. Kept in this browser like the design (restored once, saved on change).
 */
export function useOutfit(shouldRestore: boolean) {
  const [outfit, setOutfit] = useState<OutfitGarment[]>(NONE);
  const hasRestored = useRef(false);
  useEffect(() => {
    if (hasRestored.current) return;
    hasRestored.current = true;
    try {
      const saved = shouldRestore ? outfitSchema.safeParse(JSON.parse(window.localStorage.getItem(SAVED_DESIGN.outfitKey) ?? "[]")) : null;
      // After this render, as the other autosaves restore: never a state change during the effect itself.
      if (saved?.success && saved.data.length > 0) { const found = saved.data; window.setTimeout(() => setOutfit(found)); }
    } catch {
      // Unreadable storage: the outfit starts empty.
    }
  }, [shouldRestore]);
  useEffect(() => {
    const timer = window.setTimeout(() => { try { window.localStorage.setItem(SAVED_DESIGN.outfitKey, JSON.stringify(outfit)); } catch { /* storage full or blocked */ } }, SAVED_DESIGN.delayMs);
    return () => window.clearTimeout(timer);
  }, [outfit]);

  const change = (index: number, garment: OutfitGarment | null) =>
    setOutfit((now) => (garment ? now.map((each, k) => (k === index ? garment : each)) : now.filter((_, k) => k !== index)));
  return {
    outfit,
    remove: (index: number) => change(index, null),
    setFabric: (index: number, fabric: FabricId) => change(index, { ...outfit[index], fabric, tuning: undefined, pieceFabrics: undefined }),
    /** One layer in (−1, toward the body) or out (+1). */
    move: (index: number, by: -1 | 1) => setOutfit((now) => {
      const to = index + by;
      if (to < 0 || to >= now.length) return now;
      const moved = [...now];
      [moved[index], moved[to]] = [moved[to], moved[index]];
      return moved;
    }),
    restore: (saved: OutfitGarment[] | undefined) => setOutfit(saved && saved.length > 0 ? saved : NONE),
  };
}
