"use client";

import { useMemo, useRef } from "react";
import type { RefObject } from "react";
import { DoubleSide } from "three";
import type { Mesh } from "three";
import type { ClothLine, StoryFrame } from "@/types/clothStory";
import { collarGeometry } from "../_features/collarGeometry";
import { useCollarPose } from "../_features/useCollarPose";

type DeelCollarProps = { story: RefObject<StoryFrame>; neck: ClothLine };

/** The standing collar (босоо зах), risen from the neck of the finished deel, in a contrasting gold silk. */
export default function DeelCollar({ story, neck }: DeelCollarProps) {
  const geometry = useMemo(() => collarGeometry(neck.points.length), [neck]);
  const mesh = useRef<Mesh>(null);
  useCollarPose(story, neck, mesh);
  return (
    <mesh ref={mesh} geometry={geometry} frustumCulled={false} visible={false}>
      <meshPhysicalMaterial color="#b8904c" roughness={0.38} metalness={0.15} sheen={1} sheenColor="#fff0c8" sheenRoughness={0.3} side={DoubleSide} />
    </mesh>
  );
}
