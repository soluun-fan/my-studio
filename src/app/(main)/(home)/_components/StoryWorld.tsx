"use client";

import { useRef } from "react";
import type { RefObject } from "react";
import type { Group } from "three";
import type { DeelDraft } from "@/types/deel";
import { useClothSetup } from "../_features/useClothSetup";
import { useGroupPose } from "../_features/useGroupPose";
import { useStoryCamera } from "../_features/useStoryCamera";
import { useStoryDirector } from "../_features/useStoryDirector";
import ClothLineView from "./ClothLineView";
import ClothSheet from "./ClothSheet";
import CuttingMat from "./CuttingMat";
import DeelCollar from "./DeelCollar";
import DeelRod from "./DeelRod";
import DraftLabel from "./DraftLabel";

type StoryWorldProps = { draft: DeelDraft; progress: RefObject<number>; reduced: boolean; cell: number };

/** Everything in the story's 3D space: the cloth, what is drawn on it, collar, rod, mat; the director and camera. */
export default function StoryWorld({ draft, progress, reduced, cell }: StoryWorldProps) {
  const story = useStoryDirector(progress, reduced);
  useStoryCamera(story, reduced);
  const { base, neck, geometry, lines, garment, offcut } = useClothSetup(draft, cell);
  const group = useRef<Group>(null);
  useGroupPose(story, group);
  const { points } = draft;
  const labels = [
    { name: "З", point: points.Z, order: 0.02 },
    { name: "B", point: points.B, order: 0.18 },
    { name: "C", point: points.C, order: 0.48 },
    { name: "D", point: points.D, order: 0.66 },
    { name: "A2", point: points.A2, order: 0.76 },
    { name: "A1", point: points.A1, order: 0.84 },
    { name: "A", point: points.A, order: 0.9 },
  ];

  return (
    <>
      <CuttingMat story={story} />
      <group ref={group}>
        <ClothSheet story={story} base={base} geometry={geometry} garment={garment} offcut={offcut} />
        {lines.map((line, index) => (
          <ClothLineView key={index} story={story} line={line} />
        ))}
        {labels.map((label) => (
          <DraftLabel key={label.name} story={story} {...label} />
        ))}
        <DeelCollar story={story} neck={neck} />
        <DeelRod story={story} />
      </group>
    </>
  );
}
