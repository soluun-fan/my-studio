"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useRef } from "react";
import { Vector3 } from "three";
import type { SewAlongStep } from "@/types/sewAlong";
import type { SewNow } from "../_features/sewNow";

/** How quickly (per second) the camera closes on where it is going, and how fast (rad/s) it circles at the start and the end. */
const EASE = 1.9, OPENING_TURN = 0.07, ENDING_TURN = 0.22;
/** Where it circles the finished deel from. */
const ENDING = { radius: 2.85, height: 1.2, target: new Vector3(0, 0.92, 0) };
const UP = new Vector3(0, 1, 0);

/**
 * The sew-along's camera: it glides to each step's view, drifts slowly round the pieces at the start, and once the deel is done
 * pulls back and circles it.
 */
export default function SewAlongCamera({ steps, now }: { steps: SewAlongStep[]; now: RefObject<SewNow> }) {
  const camera = useThree((three) => three.camera);
  const looking = useRef(new Vector3(0, 0.95, 0));
  const wanted = useRef(new Vector3());

  useFrame((_, delta) => {
    const { state, isDone, doneFor } = now.current;
    const blend = 1 - Math.exp(-EASE * Math.min(delta, 0.1));
    if (isDone) {
      const angle = Math.atan2(steps.at(-1)!.camera.position[0], steps.at(-1)!.camera.position[2]) + doneFor * ENDING_TURN;
      wanted.current.set(Math.sin(angle) * ENDING.radius, ENDING.height, Math.cos(angle) * ENDING.radius);
      camera.position.lerp(wanted.current, blend * 0.6);
      looking.current.lerp(ENDING.target, blend);
    } else {
      const step = steps[Math.min(state.step, steps.length - 1)];
      wanted.current.fromArray(step.camera.position);
      if (step.action === "pieces") wanted.current.applyAxisAngle(UP, -(now.current.camera + state.needle * step.seconds) * OPENING_TURN);
      camera.position.lerp(wanted.current, blend);
      looking.current.lerp(new Vector3().fromArray(step.camera.target), blend);
    }
    camera.lookAt(looking.current);
  });
  return null;
}
