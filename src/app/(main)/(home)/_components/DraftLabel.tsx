"use client";

import { useEffect, useMemo, useRef } from "react";
import type { RefObject } from "react";
import type { Sprite } from "three";
import type { StoryFrame } from "@/types/clothStory";
import type { Point } from "@/types/pattern";
import { labelSprite } from "../_features/labelSprite";
import { useLabelPose } from "../_features/useLabelPose";

type DraftLabelProps = { story: RefObject<StoryFrame>; name: string; point: Point; order: number };

/** A draft point's name in chalk, pinned to the cloth where the drawing passes it. */
export default function DraftLabel({ story, name, point, order }: DraftLabelProps) {
  const sprite = useMemo(() => labelSprite(name, "#f3ead6"), [name]);
  const label = useRef<Sprite>(null);
  useLabelPose(story, point, order, label);
  useEffect(
    () => () => {
      sprite.material.map?.dispose();
      sprite.material.dispose();
    },
    [sprite],
  );
  return <primitive ref={label} object={sprite} />;
}
