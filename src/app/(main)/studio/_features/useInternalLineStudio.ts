"use client";

import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { InternalLine } from "@/types/internalLines";
import type { GarmentSpec } from "@/types/pattern";
import { useInternalLines } from "./useInternalLines";

/** Everything the internal line tool, its panel and the sheet share (B4), handed down by `InternalLinesContext`. */
export type InternalLineStudio = ReturnType<typeof useInternalLineStudio>;

/** The design's internal lines, their edits and the line picked (the one the panel shows); removing the picked line unpicks it. */
export function useInternalLineStudio(spec: GarmentSpec, setSpec: Dispatch<SetStateAction<GarmentSpec>>) {
  const lines = spec.internalLines ?? [];
  const store = useInternalLines(setSpec, lines);
  const [selected, select] = useState<InternalLine["id"] | null>(null);
  const picked = lines.find(({ id }) => id === selected) ?? null;
  const remove = (id: InternalLine["id"]) => { store.remove(id); if (id === selected) select(null); };
  return { lines, ...store, remove, selected, select, picked };
}
