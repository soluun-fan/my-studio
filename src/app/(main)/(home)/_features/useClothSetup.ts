"use client";

import { useEffect, useMemo } from "react";
import type { ClothLine } from "@/types/clothStory";
import type { DeelDraft } from "@/types/deel";
import { brocadeTexture } from "./brocadeTexture";
import { clothBase } from "./clothBase";
import { clothGeometry } from "./clothGeometry";
import { clothMask } from "./clothMask";
import { clothMaterial } from "./clothMaterial";
import { clothQuarters } from "./clothQuarters";
import { displayDepth } from "./displayDepth";
import { storyLines } from "./storyLines";

/**
 * Builds the story's cloth once from the real draft: grid, shared geometry, lines, the neck ring for the collar,
 * mask and brocade textures and the two materials (deel, offcut). `cell` is the grid size in mm (coarser on phones).
 * Frees the GPU copies when the scene goes.
 */
export function useClothSetup(draft: DeelDraft, cell: number) {
  const setup = useMemo(() => {
    const quarters = clothQuarters(draft);
    const base = clothBase(quarters, cell);
    const [minU, minV] = base.bounds;
    const mask = clothMask(quarters, base.bounds);
    const brocade = brocadeTexture();
    const neck: ClothLine = {
      closed: false,
      points: quarters.neck.map((p) => ({ u: p.x, v: p.y, depth: displayDepth(Math.abs(p.x), Math.abs(p.y), quarters.seam) })),
    };
    return {
      base,
      neck,
      geometry: clothGeometry(base),
      lines: storyLines(draft, quarters, { u: -minU, v: -minV }),
      garment: clothMaterial(mask, brocade, base.bounds, false),
      offcut: clothMaterial(mask, brocade, base.bounds, true),
      textures: [mask, brocade],
    };
  }, [draft, cell]);

  useEffect(
    () => () => {
      Object.values(setup.geometry).forEach((geometry) => geometry.dispose());
      setup.textures.forEach((texture) => texture.dispose());
      setup.garment.material.dispose();
      setup.offcut.material.dispose();
    },
    [setup],
  );

  return setup;
}
