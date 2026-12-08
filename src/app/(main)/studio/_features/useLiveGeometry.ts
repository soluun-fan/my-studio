"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { BufferAttribute, BufferGeometry, Float32BufferAttribute } from "three";
import type { LiveFrame, LivePart } from "@/types/live";
import type { LiveClothLink } from "./LiveClothLink";
import { tightnessColor } from "./tightnessColor";

/** A live piece's mesh, moved along with every new frame. */
export function useLiveGeometry(link: LiveClothLink, { first, count, index, uv }: LivePart): BufferGeometry {
  const drawn = useRef<LiveFrame | null>(null);
  const geometry = useMemo(() => {
    const built = new BufferGeometry();
    built.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
    built.setAttribute("color", new BufferAttribute(new Float32Array(count * 3), 3));
    built.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    built.setIndex(index);
    return built;
  }, [count, index, uv]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(() => {
    if (!link.frame || drawn.current === link.frame) return;
    drawn.current = link.frame;
    const position = geometry.getAttribute("position") as BufferAttribute;
    position.copyArray(link.frame.positions.subarray(first * 3, (first + count) * 3));
    position.needsUpdate = true;
    const color = geometry.getAttribute("color") as BufferAttribute;
    for (let v = 0; v < count; v++) tightnessColor(link.frame.tightness[first + v], color.array as Float32Array, v * 3);
    color.needsUpdate = true;
    geometry.computeVertexNormals();
    // Picking looks here first: a stale sphere would miss cloth that has moved.
    geometry.computeBoundingSphere();
  });
  return geometry;
}
