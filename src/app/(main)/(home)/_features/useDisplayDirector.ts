"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { StoryFrame } from "@/types/clothStory";
import { storyState } from "./storyState";

const SETTLE = 0.3;

export function useDisplayDirector() {
  const story = useRef<StoryFrame>({ progress: 1, state: storyState(1, 0), time: 0, idle: 0, changed: true });

  useFrame((_, delta) => {
    const frame = story.current;
    frame.time += Math.min(delta, 0.1);
    frame.changed = frame.time < SETTLE;
  }, -2);

  return story;
}
