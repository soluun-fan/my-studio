"use client";

import type { RefObject } from "react";
import type { DeelDraft } from "@/types/deel";
import type { DeelColourway, DisplayedDeel, DisplayFraming } from "@/types/clothStory";
import { useClothSetup } from "../_features/useClothSetup";
import { useDisplayCamera } from "../_features/useDisplayCamera";
import { useDisplayDirector } from "../_features/useDisplayDirector";
import { useDisplayMaterials } from "../_features/useDisplayMaterials";
import { useDisplayPose } from "../_features/useDisplayPose";
import DisplayDeel from "./DisplayDeel";

export type DeelDisplayWorldProps = {
  draft: DeelDraft;
  deels: DisplayedDeel[];
  framing: DisplayFraming;
  colourway?: DeelColourway["id"];
  view?: RefObject<number>;
  reduced: boolean;
  cell: number;
};

export default function DeelDisplayWorld({ draft, deels, framing, colourway, view, reduced, cell }: DeelDisplayWorldProps) {
  const story = useDisplayDirector();
  useDisplayCamera(framing, reduced);
  const { base, neck, geometry, lines, textures } = useClothSetup(draft, cell);
  useDisplayPose(story, base, geometry);
  const materials = useDisplayMaterials(textures[0], textures[1], base.bounds);
  const finishing = lines.filter((line) => line.kind === "seam" || line.kind === "trim");

  return (
    <>
      {deels.map((deel) => (
        <DisplayDeel
          key={deel.position.join()}
          story={story}
          deel={deel}
          geometry={geometry.garment}
          material={materials[colourway ?? deel.colourway]}
          neck={neck}
          lines={finishing}
          view={view ?? null}
          reduced={reduced}
        />
      ))}
    </>
  );
}
