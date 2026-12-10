"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect } from "react";
import type { RefObject } from "react";
import { PerspectiveCamera, Vector3 } from "three";
import type { StoryFrame } from "@/types/clothStory";

/** Widest screen (px) laid out as a phone: words below, cloth above. */
const NARROW = 1024;
const target = new Vector3();
const sway = { x: 0, y: 0 };

/**
 * Flies the camera along the story's path. Narrow screens step back so the cloth fits the width; a lens shift keeps
 * the cloth clear of the words (right of them on wide screens, above them on phones); the pointer adds a slight,
 * eased parallax (none with reduced motion).
 */
export function useStoryCamera(story: RefObject<StoryFrame>, reduced: boolean) {
  const camera = useThree((three) => three.camera);
  const size = useThree((three) => three.size);

  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const wide = size.width >= NARROW;
    const shiftX = wide ? -0.17 * size.width : 0;
    const shiftY = wide ? 0 : 0.17 * size.height;
    camera.setViewOffset(size.width, size.height, shiftX, shiftY, size.width, size.height);
    camera.updateProjectionMatrix();
    return () => camera.clearViewOffset();
  }, [camera, size]);

  useFrame(({ pointer }, delta) => {
    const { position, target: look } = story.current.state.camera;
    const aspect = size.width / Math.max(1, size.height);
    const stepBack = Math.max(1, 0.98 / aspect);
    const ease = 1 - Math.exp(-Math.min(delta, 0.1) * 3);
    sway.x += ((reduced ? 0 : pointer.x) - sway.x) * ease;
    sway.y += ((reduced ? 0 : pointer.y) - sway.y) * ease;
    target.set(look[0], look[1], look[2]);
    camera.position.set(
      look[0] + (position[0] - look[0]) * stepBack + sway.x * 0.22,
      look[1] + (position[1] - look[1]) * stepBack + sway.y * 0.14,
      look[2] + (position[2] - look[2]) * stepBack,
    );
    camera.lookAt(target);
  }, -1);
}
