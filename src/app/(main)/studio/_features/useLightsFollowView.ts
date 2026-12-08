"use client";

import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import type { Group } from "three";

/** Turns the lights, and what shiny cloth mirrors, round the garment with the viewer. */
export function useLightsFollowView(rig: RefObject<Group | null>): void {
  useFrame(({ camera, scene }) => {
    if (!rig.current) return;
    const angle = Math.atan2(camera.position.x, camera.position.z);
    rig.current.rotation.set(0, angle, 0);
    scene.environmentRotation.set(0, angle, 0);
  });
}
