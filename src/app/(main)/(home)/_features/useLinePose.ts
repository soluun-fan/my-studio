"use client";

import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import type { Line, LineBasicMaterial } from "three";
import type { StoryFrame, StoryLine } from "@/types/clothStory";
import { lineLook } from "./lineLook";
import { posePoint } from "./posePoint";

/**
 * Keeps one drawn line on the cloth: posed through the same folds as the cloth, just above its surface, drawn in
 * up to its share of the story (`draw`), faded by its kind's look. Hidden when fully faded.
 */
export function useLinePose(story: RefObject<StoryFrame>, line: StoryLine, object: RefObject<Line | null>) {
  useFrame(() => {
    if (!object.current) return;
    const { state, time, changed } = story.current;
    const look = lineLook(line.kind, state);
    const visible = look.opacity > 0.01 && look.draw > 0.001;
    Object.assign(object.current, { visible });
    Object.assign(object.current.material as LineBasicMaterial, { opacity: look.opacity });
    object.current.geometry.setDrawRange(0, Math.ceil(line.points.length * look.draw));
    if (!visible || !changed) return;
    const position = object.current.geometry.getAttribute("position");
    const out = position.array as Float32Array;
    line.points.forEach((p, i) => posePoint(p.u, p.v, p.depth, look.lift, state, time, out, i * 3));
    position.needsUpdate = true;
  }, -1);
}
