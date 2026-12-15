"use client";

import { useEffect, useMemo } from "react";
import { BufferGeometry, Float32BufferAttribute } from "three";
import type { MannequinMesh } from "@/types/mannequin";
import { evenBustShading } from "./evenBustShading";

/** The mannequin's surface as a three.js mesh (a display mannequin's with its bust evenly lit); disposed when another mannequin replaces it. */
export function useMannequinGeometry(mesh: MannequinMesh, isDisplay: boolean): BufferGeometry {
  const geometry = useMemo(() => {
    const built = new BufferGeometry();
    built.setAttribute("position", new Float32BufferAttribute(mesh.position, 3));
    built.setIndex(mesh.index);
    built.computeVertexNormals();
    if (isDisplay) evenBustShading(mesh, built.getAttribute("normal").array as Float32Array);
    // Its head is drawn apart: what closes the neck is there for the cloth only.
    if (mesh.heads) built.setDrawRange(0, mesh.heads.bodyIndexCount);
    return built;
  }, [mesh, isDisplay]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}
