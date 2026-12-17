"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { PerspectiveCamera } from "three";
import type { StillSettings } from "@/types/renderStill";
import { renderStill } from "../_features/renderStill";

type StillFrameProps = {
  settings: StillSettings; /** Whether the window shows the fold shade (not for pieces laid apart or a fit map). */ isShaded: boolean;
  onTaken: (still: Blob | null) => void;
};

/** Renders one high-quality still (I1) after the next frame is drawn, off screen; mounted for one still only. */
export default function StillFrame({ settings, isShaded, onTaken }: StillFrameProps) {
  const isTaken = useRef(false);
  useFrame(({ gl, scene, camera }) => {
    if (isTaken.current) return;
    isTaken.current = true;
    let still: Promise<Blob | null>;
    try {
      still = renderStill(gl, scene, camera as PerspectiveCamera, settings, isShaded);
    } catch {
      still = Promise.resolve(null);
    }
    still.then(onTaken, () => onTaken(null));
  }, 2);
  return null;
}
