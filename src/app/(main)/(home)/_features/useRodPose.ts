"use client";

import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import type { Group } from "three";
import type { StoryFrame } from "@/types/clothStory";

/** Slides the hanging rod in through the sleeves from the centre outwards as the deel is finished. */
export function useRodPose(story: RefObject<StoryFrame>, rod: RefObject<Group | null>) {
  useFrame(() => {
    if (!rod.current) return;
    const { rod: shown } = story.current.state;
    Object.assign(rod.current, { visible: shown > 0.01 });
    rod.current.scale.set(Math.max(0.001, shown), 1, 1);
  }, -1);
}
