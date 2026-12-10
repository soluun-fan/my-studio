"use client";

import { useMemo, useRef } from "react";
import type { RefObject } from "react";
import { GridHelper } from "three";
import type { StoryFrame } from "@/types/clothStory";
import { useMatPose } from "../_features/useMatPose";

type CuttingMatProps = { story: RefObject<StoryFrame> };

/** A cutting mat's 5 cm grid behind the folded cloth while the quarter is drawn and cut. */
export default function CuttingMat({ story }: CuttingMatProps) {
  const grid = useMemo(() => {
    const helper = new GridHelper(3, 60, "#c8a35c", "#5a4a30");
    const material = helper.material as { transparent: boolean; depthWrite: boolean };
    material.transparent = true;
    material.depthWrite = false;
    return helper;
  }, []);
  const ref = useRef<GridHelper>(null);
  useMatPose(story, ref);
  return <primitive ref={ref} object={grid} rotation={[Math.PI / 2, 0, 0]} position={[0.38, -0.62, -0.08]} visible={false} />;
}
