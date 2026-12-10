"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { RefObject } from "react";
import type { StoryFrame } from "@/types/clothStory";
import { STORY_BEATS } from "./storyBeats";
import { storyState } from "./storyState";

/** How quickly the cloth catches up with the scroll (1/s): smooth, but never far behind the words. */
const FOLLOW = 4.5;

/**
 * Runs first every frame: eases the story towards the scroll position (`target`, 0..1) and works out the cloth state
 * everything else reads. With reduced motion it shows each chapter's finished still instead, and nothing drifts.
 */
export function useStoryDirector(target: RefObject<number>, reduced: boolean) {
  const story = useRef<StoryFrame>({ progress: -1, state: storyState(0, 0), time: 0, idle: 0, changed: true });

  useFrame((_, delta) => {
    const frame = story.current;
    const dt = Math.min(delta, 0.1);
    const goal = target.current;
    let next: number;
    if (reduced) {
      const nearest = STORY_BEATS.chapters.reduce<number>((best, at, i) => (Math.abs(at - goal) < Math.abs(STORY_BEATS.chapters[best] - goal) ? i : best), 0);
      next = STORY_BEATS.rest[nearest];
    } else {
      // First frame (progress −1): start where the page already is, never replay the way there.
      const from = frame.progress < 0 ? goal : frame.progress;
      next = from + (goal - from) * (1 - Math.exp(-dt * FOLLOW));
      if (Math.abs(goal - next) < 1e-5) next = goal;
      frame.time += dt;
      frame.idle = next > 0.97 ? frame.idle + dt * 0.22 : frame.idle * Math.exp(-dt * 2.5);
    }
    const moved = next !== frame.progress;
    frame.progress = next;
    frame.state = storyState(next, frame.time, frame.idle);
    // Any move (the first frame counts: progress starts at −1), the wind and the idle turn all need the cloth posed again.
    frame.changed = moved || (!reduced && frame.state.ripple > 0.05) || frame.idle > 1e-4;
  }, -2);

  return story;
}
