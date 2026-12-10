"use client";

import { useRef } from "react";
import type { RefObject } from "react";
import type { BufferGeometry, Group, MeshPhysicalMaterial } from "three";
import type { ClothLine, DisplayedDeel, StoryFrame, StoryLine } from "@/types/clothStory";
import { useDeelTurn } from "../_features/useDeelTurn";
import ClothLineView from "./ClothLineView";
import DeelCollar from "./DeelCollar";
import DeelRod from "./DeelRod";

type DisplayDeelProps = {
  story: RefObject<StoryFrame>;
  deel: DisplayedDeel;
  geometry: BufferGeometry;
  material: MeshPhysicalMaterial;
  neck: ClothLine;
  lines: StoryLine[];
  view: RefObject<number> | null;
  reduced: boolean;
};

export default function DisplayDeel({ story, deel, geometry, material, neck, lines, view, reduced }: DisplayDeelProps) {
  const group = useRef<Group>(null);
  useDeelTurn(group, deel, view, reduced);

  return (
    <group ref={group} position={deel.position} rotation={[0, deel.yaw, 0]}>
      <mesh geometry={geometry} material={material} frustumCulled={false} />
      {lines.map((line, index) => (
        <ClothLineView key={index} story={story} line={line} />
      ))}
      <DeelCollar story={story} neck={neck} />
      <DeelRod story={story} />
    </group>
  );
}
