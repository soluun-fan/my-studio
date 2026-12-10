"use client";

import { useRef } from "react";
import type { RefObject } from "react";
import type { Mesh } from "three";
import type { ClothBase, StoryFrame } from "@/types/clothStory";
import type { ClothGeometry } from "../_features/clothGeometry";
import type { clothMaterial } from "../_features/clothMaterial";
import { useClothPose } from "../_features/useClothPose";

type ClothSheetProps = {
  story: RefObject<StoryFrame>;
  base: ClothBase;
  geometry: ClothGeometry;
  garment: ReturnType<typeof clothMaterial>;
  offcut: ReturnType<typeof clothMaterial>;
};

/** The one length of cloth: the deel and its offcut, one sheet until the cut. */
export default function ClothSheet({ story, base, geometry, garment, offcut }: ClothSheetProps) {
  const garmentMesh = useRef<Mesh>(null);
  const offcutMesh = useRef<Mesh>(null);
  useClothPose(story, base, geometry, garmentMesh, offcutMesh);

  return (
    <>
      <mesh ref={garmentMesh} geometry={geometry.garment} material={garment.material} frustumCulled={false} />
      <mesh ref={offcutMesh} geometry={geometry.offcut} material={offcut.material} frustumCulled={false} />
    </>
  );
}
