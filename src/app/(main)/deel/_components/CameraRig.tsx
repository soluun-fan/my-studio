"use client";

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import type { Vector3 } from "three";
import { VIEWER } from "@/lib/constants";

export type FittingView = "front" | "side" | "back";

const TARGET_Y = 0.95;

type Controls = { target: Vector3; update: () => void };

/** Moves the camera to the chosen side of the mannequin (front faces +z) and aims the orbit controls at its middle. */
export default function CameraRig({ view, turn }: { view: FittingView; turn: number }) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as unknown as Controls | null;

  useEffect(() => {
    const d = VIEWER.cameraDistance;
    const [x, z] = view === "front" ? [0, d] : view === "side" ? [d, 0] : [0, -d];
    camera.position.set(x, TARGET_Y + 0.1, z);
    controls?.target.set(0, TARGET_Y, 0);
    controls?.update();
  }, [camera, controls, view, turn]);
  return null;
}
