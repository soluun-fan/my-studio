"use client";

import { useEffect, useMemo } from "react";
import { Vector3 } from "three";
import type { DrapedGarment } from "@/types/drape";
import type { GarmentPart } from "@/types/garment3d";
import { drapedPartGeometry } from "./drapedPartGeometry";
import { roundedParts } from "./roundedParts";
import { surfaceNormals } from "./surfaceNormals";

const toPoints = (values: number[]) => Array.from({ length: values.length / 3 }, (_, i) => new Vector3().fromArray(values, i * 3));

/** The draped garment's pieces as three.js meshes and lines; disposed when another garment replaces them. */
export function useGarmentParts(garment: DrapedGarment): GarmentPart[] {
  const parts = useMemo(() => {
    const rounded = roundedParts(garment.parts), normals = surfaceNormals(rounded);
    return rounded.map((part, k): GarmentPart => ({
      key: part.key,
      pieceId: part.pieceId,
      finish: part.finish,
      offset: part.offset,
      tightness: part.tightness,
      fit: part.fit,
      geometry: drapedPartGeometry(part, normals[k]),
      stitches: part.stitches.map(toPoints),
      patternLines: part.patternLines.map((line) => ({ points: toPoints(line.points), isCut: line.isCut })),
    }));
  }, [garment]);
  useEffect(() => () => parts.forEach((part) => part.geometry.dispose()), [parts]);
  return parts;
}
