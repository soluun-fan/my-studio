"use client";

import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import type { ClothBase, StoryFrame } from "@/types/clothStory";
import type { ClothGeometry } from "./clothGeometry";
import { posePoint } from "./posePoint";

export function useDisplayPose(story: RefObject<StoryFrame>, base: ClothBase, geometry: ClothGeometry) {
  useFrame(() => {
    const { state, time, changed } = story.current;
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
