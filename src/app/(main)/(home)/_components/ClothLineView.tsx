"use client";

import { useMemo, useRef } from "react";
import type { RefObject } from "react";
import type { Line } from "three";
import type { StoryFrame, StoryLine } from "@/types/clothStory";
import { lineLook } from "../_features/lineLook";
import { storyLineObject } from "../_features/storyLineObject";
import { useLinePose } from "../_features/useLinePose";
import { storyState } from "../_features/storyState";

type ClothLineViewProps = { story: RefObject<StoryFrame>; line: StoryLine };

/** One line drawn on the cloth (fold mark, chalk, cut, seam or trim), riding the cloth through every fold. */
export default function ClothLineView({ story, line }: ClothLineViewProps) {
  const object = useMemo(() => storyLineObject(line.points.length, lineLook(line.kind, storyState(0, 0)).color), [line]);
  const ref = useRef<Line>(null);
  useLinePose(story, line, ref);
  return <primitive ref={ref} object={object} />;
}
