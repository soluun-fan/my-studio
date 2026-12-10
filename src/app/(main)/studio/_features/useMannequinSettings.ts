"use client";

import { useState } from "react";
import type { MannequinLook, MannequinSettings } from "@/types/garment3d";

const START: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed" };

/**
 * The mannequin the garment is fitted on. A torso with or without upper arms belongs to the dress form:
 * switching to the anatomical body shows it whole, with arms.
 */
export function useMannequinSettings() {
  const [mannequin, setMannequin] = useState<MannequinSettings>(START);
  // Apart from the settings: the cloth hangs the same whatever a body is made of, so nothing is draped again.
  const [look, setLook] = useState<MannequinLook>("sculpted");
  const changeMannequin = (change: Partial<MannequinSettings>) =>
    setMannequin((current) => {
      const next = { ...current, ...change };
      return next.kind === "body" && next.display !== "none" ? { ...next, display: "full" } : next;
    });
  return { mannequin, changeMannequin, look, setLook };
}
