"use client";

import { useEffect, useMemo } from "react";
import type { BufferGeometry, Vector3 } from "three";
import type { ArmRig, PatternLine, PieceGrid } from "@/types/garment3d";
import type { DraftedPattern, GarmentSpec, PieceId } from "@/types/pattern";
import { buildGarmentGeometry } from "./buildGarmentGeometry";

export type GarmentPart = {
  key: string;
  pieceId: PieceId;
  /** Sewn shape in `position`; the flat 2D pattern shape in morph target 0. */
  geometry: BufferGeometry;
  /** Where the part moves to (m) in the exploded view, while it unfolds flat. */
  offset: [number, number, number];
  /** Topstitching (dashed), shown while sewn. */
  stitches: Vector3[][];
  /** Seam lines (thin, solid), shown while sewn; they follow the cloth like the stitches. */
  seams: Vector3[][];
  /** Seam and cut lines of the pattern, shown on the flat piece. */
  patternLines: PatternLine[];
  finish: "fabric" | "band";
  clothGrid?: PieceGrid;
};

/** Rebuild and dispose preview meshes when the draft changes. */
export function useGarmentGeometry(spec: GarmentSpec, pattern: DraftedPattern, arms: ArmRig[]) {
  const garment = useMemo(() => buildGarmentGeometry(spec, pattern, arms), [spec, pattern, arms]);
  useEffect(() => () => garment.parts.forEach((part) => part.geometry.dispose()), [garment]);
  return garment;
}
