"use client";

import { useEffect, useMemo } from "react";
import { Vector3 } from "three";
import { aboveHairline } from "@/lib/mannequin/aboveHairline";
import { headHair } from "@/lib/mannequin/headHair";
import { skullCentre } from "@/lib/mannequin/skullCentre";
import type { MannequinGender } from "@/types/garment3d";
import type { MannequinHeads } from "@/types/mannequin";
import { drawnGeometry } from "./drawnGeometry";

/** A face is modelled for being smoothed out this often before it is shown. */
const FACE_ROUNDS = 2;
/** Skin this far (m) inside the hairline is never seen, and would only glint through the thin hair. */
const COVERED = 0.015;

/** The meshes of a body's head: its egg (`isPlain`), or its face with the hair combed over it. Disposed when others replace them. */
export function useHeadGeometries(heads: MannequinHeads, gender: MannequinGender, isPlain: boolean) {
  const geometries = useMemo(() => {
    if (isPlain) return { head: drawnGeometry(heads.egg, 0), hair: null };
    const [, eyeY, eyeZ] = heads.eyes.centres[0];
    const middleZ = skullCentre(eyeY, eyeZ).z;
    const isCovered = (at: Vector3) => aboveHairline(at, eyeY, middleZ) > COVERED;
    return { head: drawnGeometry(heads.face, FACE_ROUNDS, isCovered), hair: drawnGeometry(headHair(heads.face, new Vector3(0, eyeY, eyeZ), gender), 0) };
  }, [heads, gender, isPlain]);
  useEffect(() => () => { geometries.head.dispose(); geometries.hair?.dispose(); }, [geometries]);
  return geometries;
}
