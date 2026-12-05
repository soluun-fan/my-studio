"use client";

import { useEffect, useState } from "react";
import type { CanvasTexture } from "three";
import { createLinenTexture } from "./createLinenTexture";

/** Linen weave texture for the dress form, created once in the browser (repeat = weave tiles across the UV range). */
export function useLinenTexture(repeatU: number, repeatV: number): CanvasTexture | null {
  const [texture] = useState(() => (typeof document === "undefined" ? null : createLinenTexture(repeatU, repeatV)));
  useEffect(() => () => texture?.dispose(), [texture]);
  return texture;
}
