"use client";

import { useLayoutEffect } from "react";
import type { BufferGeometry } from "three";
import { BufferAttribute } from "three";
import { spreadToLip } from "./spreadToLip";
import { tightnessColor } from "./tightnessColor";

/** Colours a finished piece by how tight its cloth is, only while the map is shown: cloth itself never carries colours of its own. */
export function useTightnessColors(geometry: BufferGeometry, tightness: number[], isShown: boolean): void {
  useLayoutEffect(() => {
    if (!isShown) return;
    const colors = new Float32Array(tightness.length * 3);
    tightness.forEach((value, v) => tightnessColor(value, colors, v * 3));
    geometry.setAttribute("color", new BufferAttribute(spreadToLip(geometry, colors), 3));
    return () => { geometry.deleteAttribute("color"); };
  }, [geometry, tightness, isShown]);
}
