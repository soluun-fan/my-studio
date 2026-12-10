"use client";

import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import type { GridHelper, Material } from "three";
import type { StoryFrame } from "@/types/clothStory";

/** Shows the cutting mat's grid behind the cloth while it is folded, drawn and cut; gone before it opens. */
export function useMatPose(story: RefObject<StoryFrame>, grid: RefObject<GridHelper | null>) {
  useFrame(() => {
    if (!grid.current) return;
    const { shoulder, centre, fall } = story.current.state;
    const shown = (Math.min(shoulder, centre) / Math.PI) * (1 - fall * 0.6);
    Object.assign(grid.current, { visible: shown > 0.01 });
    Object.assign(grid.current.material as Material, { opacity: 0.32 * shown });
  }, -1);
}
