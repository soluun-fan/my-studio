"use client";

import { useEffect, useState } from "react";
import { FABRIC_TEXTURE_PX } from "@/lib/constants";
import type { FabricDye, FabricWeave } from "@/types/fabric";
import { requestFabric } from "./requestFabric";
import { savedSwatches } from "./savedSwatches";

/** The swatch shows the fabric's third mip level (4 px per 1 mm… a quarter of full size), this many pixels square: about 24 mm of cloth. */
const LEVEL = 2;
const SIDE = 96;
/** Light falls across the yarns: crests this much brighter than valleys. */
const RELIEF = 0.45;
const drawn = new Map<string, string>();

/**
 * A small picture of a fabric as CLO's library shows it: its own weave in its colours, lit across the yarns, as a data URL (null until
 * drawn). Drawn once per weave and colour and shared, and kept in this browser for the next visit (`savedSwatches`).
 */
export function useFabricSwatch(weave: FabricWeave, { hex, print, printHex }: FabricDye): string | null {
  const key = [weave, hex, print, printHex].join("|");
  const [made, setMade] = useState<{ key: string; url: string } | null>(null);
  useEffect(() => {
    if (drawn.has(key)) return;
    let isCurrent = true;
    const saved = savedSwatches.get(key);
    if (saved) {
      drawn.set(key, saved);
      window.setTimeout(() => { if (isCurrent) setMade({ key, url: saved }); });
      return () => { isCurrent = false; };
    }
    void requestFabric(weave, { hex, print, printHex }).then(({ color, height }) => {
      const width = FABRIC_TEXTURE_PX >> LEVEL, canvas = document.createElement("canvas");
      canvas.width = canvas.height = SIDE;
      const context = canvas.getContext("2d");
      if (!context) return;
      const image = context.createImageData(SIDE, SIDE);
      for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
        const from = (y * width + x) * 4, to = (y * SIDE + x) * 4, light = 1 - RELIEF / 2 + (RELIEF * height[LEVEL][from]) / 255;
        for (let channel = 0; channel < 3; channel++) image.data[to + channel] = color[LEVEL][from + channel] * light;
        image.data[to + 3] = 255;
      }
      context.putImageData(image, 0, 0);
      const url = canvas.toDataURL();
      drawn.set(key, url);
      savedSwatches.set(key, url);
      if (isCurrent) setMade({ key, url });
    });
    return () => { isCurrent = false; };
  }, [key, weave, hex, print, printHex]);
  return drawn.get(key) ?? (made?.key === key ? made.url : null);
}
