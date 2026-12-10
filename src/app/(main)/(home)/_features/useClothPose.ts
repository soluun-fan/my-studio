"use client";

import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import type { Mesh, MeshPhysicalMaterial } from "three";
import type { ClothBase, StoryFrame } from "@/types/clothStory";
import type { ClothGeometry } from "./clothGeometry";
import type { ClothUniforms } from "./clothMaterial";
import { posePoint } from "./posePoint";

/** Dye wave reach (mm from the neck) when it has passed the whole cloth. */
const DYE_REACH = 1650;

/**
 * Poses every vertex of the cloth for the story's current frame (only when it changed), smooths the normals over
 * the whole sheet, feeds the dye and cut glow to the deel's shader and lets the offcut fall away and fade.
 */
export function useClothPose(story: RefObject<StoryFrame>, base: ClothBase, geometry: ClothGeometry, garment: RefObject<Mesh | null>, offcut: RefObject<Mesh | null>) {
  useFrame(() => {
    const { state, time, changed } = story.current;
    if (garment.current) {
      const uniforms = (garment.current.material as MeshPhysicalMaterial).userData.uniforms as ClothUniforms;
      Object.assign(uniforms.uDyeReach, { value: state.dye * DYE_REACH });
      Object.assign(uniforms.uEdge, { value: state.cut * (1 - state.fall) });
    }
    if (offcut.current) {
      Object.assign(offcut.current, { visible: state.fall < 0.995 });
      offcut.current.position.set(0, -1.7 * state.fall * state.fall, -0.25 * state.fall);
      offcut.current.rotation.set(0.55 * state.fall, 0, 0.12 * state.fall);
      Object.assign(offcut.current.material as MeshPhysicalMaterial, { opacity: 1 - state.fall });
    }
    if (!changed) return;
    const position = geometry.sheet.getAttribute("position");
    const out = position.array as Float32Array;
    for (let i = 0; i < base.depth.length; i++) {
      posePoint(base.pattern[i * 2], base.pattern[i * 2 + 1], base.depth[i], 0, state, time, out, i * 3);
    }
    position.needsUpdate = true;
    geometry.sheet.computeVertexNormals();
  }, -1);
}
