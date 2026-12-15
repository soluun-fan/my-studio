"use client";

import { useCallback, useMemo, useState } from "react";
import { COLOURWAYS_MAX, DENIM_HEX, FABRIC_COLORS } from "@/lib/constants";
import type { FabricDye, FabricId, PhotoLook } from "@/types/fabric";
import { contrastingHex } from "./contrastingHex";
import type { Colourway, PickedDye } from "./savedDesignSchema";

const NOTHING_PICKED: Colourway = { fabricHex: null, print: "plain", printHex: null };

/** A colourway's colours on this fabric: what was picked, else the fabric's own colour and a pattern colour that stands out on it. */
function dyeOf(way: Colourway, material: FabricId): FabricDye {
  const hex = way.fabricHex ?? (material === "denim" || material === "denimHeavy" ? DENIM_HEX : FABRIC_COLORS[0].hex);
  return { hex, print: way.print, printHex: way.printHex ?? contrastingHex(hex) };
}

/**
 * The chosen fabric and its colourways: the same garment in other colours and patterns, one shown at a time. Denim comes in indigo:
 * choosing it switches the colour to indigo (and leaving it switches back) unless a colour was picked by hand, which is then kept for
 * every fabric. Until its own colour is picked, a pattern takes one that stands out on the cloth. Colour never changes the drape, so
 * switching colourway shows at once. A garment read from a photo starts in the photo's fabric and colours (`initial`).
 */
export function useFabricChoice(initial?: PhotoLook) {
  const [material, setMaterial] = useState<FabricId>(initial?.fabric ?? "jersey");
  const [ways, setWays] = useState(() => {
    const way: Colourway = initial ? { fabricHex: initial.fabricHex, print: initial.print, printHex: initial.printHex } : NOTHING_PICKED;
    return { all: [way], shown: 0 };
  });
  const dye = dyeOf(ways.all[ways.shown], material);
  const changeDye = ({ hex: fabricHex, ...change }: Partial<FabricDye>) =>
    setWays(({ all, shown }) => ({ shown, all: all.map((way, k) => (k === shown ? { ...way, ...change, ...(fabricHex ? { fabricHex } : {}) } : way)) }));
  const picked: PickedDye = useMemo(() => ({ ...ways.all[ways.shown], colourways: ways.all, colourway: ways.shown }), [ways]);
  const setPicked = useCallback(({ colourways, colourway, ...way }: PickedDye) => {
    const all = colourways.length > 0 ? colourways : [way];
    setWays({ all, shown: Math.min(colourway, all.length - 1) });
  }, []);
  const colourways = {
    dyes: ways.all.map((way) => dyeOf(way, material)),
    shown: ways.shown,
    canAdd: ways.all.length < COLOURWAYS_MAX,
    show: (shown: number) => setWays(({ all }) => ({ all, shown })),
    /** A copy of the colourway shown, to change. */
    add: () => setWays(({ all, shown }) => (all.length < COLOURWAYS_MAX ? { all: [...all, all[shown]], shown: all.length } : { all, shown })),
    remove: () => setWays(({ all, shown }) => (all.length > 1 ? { all: all.filter((_, k) => k !== shown), shown: Math.max(0, shown - 1) } : { all, shown })),
  };
  return { material, setMaterial, dye, changeDye, picked, setPicked, colourways };
}
