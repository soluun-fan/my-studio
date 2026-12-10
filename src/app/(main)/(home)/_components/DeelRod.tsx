"use client";

import { useRef } from "react";
import type { RefObject } from "react";
import type { Group } from "three";
import type { StoryFrame } from "@/types/clothStory";
import { useRodPose } from "../_features/useRodPose";

type DeelRodProps = { story: RefObject<StoryFrame> };

/** The wooden rod a deel is hung on to keep its shape, slid through both sleeves at the shoulder fold. */
export default function DeelRod({ story }: DeelRodProps) {
  const rod = useRef<Group>(null);
  useRodPose(story, rod);
  return (
    <group ref={rod} position={[0, -0.05, 0]} visible={false}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.011, 0.011, 2.06, 16]} />
        <meshStandardMaterial color="#4a3222" roughness={0.45} metalness={0.05} />
      </mesh>
      {[-1.03, 1.03].map((x) => (
        <mesh key={x} position={[x, 0, 0]}>
          <sphereGeometry args={[0.02, 16, 12]} />
          <meshStandardMaterial color="#b8924f" roughness={0.3} metalness={0.7} />
        </mesh>
      ))}
    </group>
  );
}
