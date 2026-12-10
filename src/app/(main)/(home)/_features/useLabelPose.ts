"use client";

import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import type { Sprite } from "three";
import type { StoryFrame } from "@/types/clothStory";
import type { Point } from "@/types/pattern";
import { posePoint } from "./posePoint";

const at = new Float32Array(3);

/**
 * Pins a draft point's label (A, A1, …) to the cloth and lets it appear when the chalk reaches it (`order`, 0..1 of
 * the drawing), fading with the chalk.
 */
export function useLabelPose(story: RefObject<StoryFrame>, point: Point, order: number, label: RefObject<Sprite | null>) {
  useFrame(() => {
    if (!label.current) return;
    const { state, time } = story.current;
    const shown = Math.min(1, Math.max(0, (state.draw - order) * 8)) * state.chalk;
    Object.assign(label.current, { visible: shown > 0.01 });
    Object.assign(label.current.material, { opacity: shown });
    if (shown <= 0.01) return;
    posePoint(point.x, point.y, 0, 2, state, time, at, 0);
    label.current.position.set(at[0], at[1], at[2]);
  }, -1);
}
