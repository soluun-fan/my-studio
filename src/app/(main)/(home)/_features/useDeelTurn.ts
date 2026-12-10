"use client";

import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import type { Group } from "three";
import type { DisplayedDeel } from "@/types/clothStory";

const TURN = 4;
const SWAY = 0.22;

export function useDeelTurn(group: RefObject<Group | null>, deel: DisplayedDeel, view: RefObject<number> | null, reduced: boolean) {
  useFrame(({ clock }, delta) => {
    const node = group.current;
    if (!node) return;
    if (view) {
      const goal = deel.yaw + view.current;
      const now = node.rotation.y;
      node.rotation.set(0, reduced ? goal : now + (goal - now) * (1 - Math.exp(-Math.min(delta, 0.1) * TURN)), 0);
      return;
    }
    node.rotation.set(0, deel.yaw + (reduced ? 0 : Math.sin(clock.elapsedTime * 0.28 + deel.phase) * SWAY), 0);
  });
}
