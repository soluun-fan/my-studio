"use client";

import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import type { Group } from "three";
import type { StoryFrame } from "@/types/clothStory";

/** Tilts the loose cloth in the air and turns the finished deel (about its centre line), every frame. */
export function useGroupPose(story: RefObject<StoryFrame>, group: RefObject<Group | null>) {
  useFrame(() => {
    const cloth = group.current;
    if (!cloth) return;
    const { tilt, spin } = story.current.state;
    cloth.rotation.set(tilt[0], tilt[1] + spin, tilt[2], "YXZ");
  }, -1);
}
