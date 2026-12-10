"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { BufferAttribute } from "three";
import type { BufferGeometry } from "three";
import type { LiveFrame, LivePart } from "@/types/live";
import { clothGeometry } from "./clothGeometry";
import type { LiveClothLink } from "./LiveClothLink";
import { spreadToLip } from "./spreadToLip";
import { tightnessColor } from "./tightnessColor";

/** A live piece's mesh, moved along with every new frame. */
export function useLiveGeometry(link: LiveClothLink, part: LivePart): BufferGeometry {
  const drawn = useRef<LiveFrame | null>(null);
  const { first, count } = part;
  const geometry = useMemo(() => {
    const built = clothGeometry(part), nothing = new Float32Array(count * 3);
    for (const name of ["position", "normal", "color"]) built.setAttribute(name, new BufferAttribute(spreadToLip(built, nothing), 3));
    return built;
  }, [part, count]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(() => {
    if (!link.frame || drawn.current === link.frame) return;
    drawn.current = link.frame;
    const show = (name: string, values: Float32Array) => {
      const attribute = geometry.getAttribute(name) as BufferAttribute;
      spreadToLip(geometry, values, attribute.array as Float32Array);
      attribute.needsUpdate = true;
    };
    const colors = new Float32Array(count * 3);
    for (let v = 0; v < count; v++) tightnessColor(link.frame.tightness[first + v], colors, v * 3);
    show("color", colors);
    show("position", link.frame.positions.subarray(first * 3, (first + count) * 3));
    geometry.computeVertexNormals();
    show("normal", (geometry.getAttribute("normal") as BufferAttribute).array.slice(0, count * 3) as Float32Array);
    // Picking looks here first: a stale sphere would miss cloth that has moved.
    geometry.computeBoundingSphere();
  });
  return geometry;
}
