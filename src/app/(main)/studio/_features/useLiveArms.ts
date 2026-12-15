"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { BufferAttribute, BufferGeometry } from "three";
import type { LiveClothLink } from "./LiveClothLink";

/** Moves the mannequin's arms as the live cloth has them: held out while it is dressed, then into their pose. `shade` adjusts the normals so moved. */
export function useLiveArms(geometry: BufferGeometry, link: LiveClothLink | null, shade?: (body: Float32Array, normals: Float32Array) => void): void {
  const drawn = useRef<Float32Array | null>(null);
  useFrame(() => {
    if (!link?.body || drawn.current === link.body) return;
    drawn.current = link.body;
    const position = geometry.getAttribute("position") as BufferAttribute;
    position.copyArray(link.body);
    position.needsUpdate = true;
    geometry.computeVertexNormals();
    shade?.(link.body, geometry.getAttribute("normal").array as Float32Array);
  });
}
