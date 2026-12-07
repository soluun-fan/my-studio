"use client";

import { useState } from "react";
import type { MannequinSettings } from "@/types/garment3d";

const START: MannequinSettings = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" };

/**
 * The mannequin the garment is fitted on. The bare torso, with or without shoulder caps, belongs to the dress form:
 * switching to the anatomical body shows it whole, with arms.
 */
export function useMannequinSettings() {
  const [mannequin, setMannequin] = useState<MannequinSettings>(START);
  const changeMannequin = (change: Partial<MannequinSettings>) =>
    setMannequin((current) => {
      const next = { ...current, ...change };
      return next.kind === "body" && next.display !== "none" ? { ...next, display: "full" } : next;
    });
  return { mannequin, changeMannequin };
}
