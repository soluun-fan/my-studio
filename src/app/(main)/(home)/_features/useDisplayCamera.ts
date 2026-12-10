"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { PerspectiveCamera, Vector3 } from "three";
import type { DisplayFraming } from "@/types/clothStory";

const NARROW = 1024;
const look = new Vector3();

export function useDisplayCamera(framing: DisplayFraming, reduced: boolean) {
  const camera = useThree((three) => three.camera);
  const size = useThree((three) => three.size);
  const sway = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const wide = size.width >= NARROW;
    const shiftX = wide ? -framing.shift * size.width : 0;
    const shiftY = wide ? 0 : framing.lift * size.height;
    camera.setViewOffset(size.width, size.height, shiftX, shiftY, size.width, size.height);
    camera.updateProjectionMatrix();
    return () => camera.clearViewOffset();
  }, [camera, size, framing]);

  useFrame(({ pointer }, delta) => {
    const { position, target } = framing;
    const stepBack = Math.max(1, framing.fitAspect / Math.max(0.1, size.width / Math.max(1, size.height)));
    const ease = 1 - Math.exp(-Math.min(delta, 0.1) * 3);
    const now = sway.current;
    now.x += ((reduced ? 0 : pointer.x) - now.x) * ease;
    now.y += ((reduced ? 0 : pointer.y) - now.y) * ease;
    look.set(target[0], target[1], target[2]);
    camera.position.set(
      target[0] + (position[0] - target[0]) * stepBack + now.x * 0.25,
      target[1] + (position[1] - target[1]) * stepBack + now.y * 0.12,
      target[2] + (position[2] - target[2]) * stepBack,
    );
    camera.lookAt(look);
  }, -1);
}
