"use client";

import { useEffect, useRef, useState } from "react";
import { SAVED_DESIGN } from "@/lib/constants";
import type { FabricId } from "@/types/fabric";
import type { OutfitGarment } from "@/types/outfit";
import type { GarmentSpec } from "@/types/pattern";
import type { LibraryItem } from "./libraryItemSchema";
import { outfitGarmentOf } from "./outfitGarmentOf";
import { outfitSchema } from "./outfitSchema";
import { withLayerAdded } from "./withLayerAdded";
import { withLayerMoved } from "./withLayerMoved";

const NONE: OutfitGarment[] = [];

/** As many garments as are worn with the edited one at most (`outfitSchema`). */
const MOST = 3;

/**
 * The outfit (plan D12, D-65): garments worn with the one being edited, innermost first (those over it flagged `isOver`). Put one
 * on from the Library, change a layer's fabric, move it in or out a layer (past the edited garment too), take it off for now
 * (hide) or for good. Kept in this browser like the design (restored once, saved on change). `initial`: what a photo link opens
 * wearing (the garment it showed below the top).
 */
export function useOutfit(shouldRestore: boolean, initial?: OutfitGarment[]) {
  const [outfit, setOutfit] = useState<OutfitGarment[]>(initial ?? NONE);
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

  // A garment put one past the last is worn innermost of none: the Underneath picker putting trousers on under a bare top.
  const change = (index: number, garment: OutfitGarment | null) => setOutfit((now) => {
    if (!garment) return now.filter((_, k) => k !== index);
    return index >= now.length ? [...now, garment].slice(0, MOST) : now.map((each, k) => (k === index ? garment : each));
  });
  return {
    outfit,
    remove: (index: number) => change(index, null),
    /** Puts `garment` in layer `index` in place of the one there (the 3D Underneath picker changing trousers to a skirt), or on, past the last. */
    put: (index: number, garment: OutfitGarment) => change(index, garment),
    setFabric: (index: number, fabric: FabricId) => change(index, { ...outfit[index], fabric, tuning: undefined, pieceFabrics: undefined }),
    /** The colour garment `index` is shown in (#rrggbb, render only, `OutfitGarment.hex`). */
    setColour: (index: number, hex: string) => change(index, { ...outfit[index], hex: hex.toLowerCase() }),
    setHidden: (index: number, isHidden: boolean) => {
      const { isHidden: _was, ...shown } = outfit[index]; // eslint-disable-line @typescript-eslint/no-unused-vars -- left off when shown
      change(index, isHidden ? { ...shown, isHidden: true } : shown);
    },
    /** One layer in (−1, toward the body) or out (+1), past the edited garment too; the edited one moves by moving its neighbour. */
    move: (index: number, by: -1 | 1) => setOutfit((now) => withLayerMoved(now, index, by)),
    /** Puts a Library garment or model on, in the layer it is usually worn in (`withLayerAdded`); false when it is no garment or the outfit is full. */
    add: (item: LibraryItem, edited: GarmentSpec) => {
      const garment = outfitGarmentOf(item, edited);
      if (!garment || outfit.length >= MOST) return false;
      setOutfit((now) => (now.length >= MOST ? now : withLayerAdded(now, edited, garment)));
      return true;
    },
    restore: (saved: OutfitGarment[] | undefined) => setOutfit(saved && saved.length > 0 ? saved : NONE),
  };
}
