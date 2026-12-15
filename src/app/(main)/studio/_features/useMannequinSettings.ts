"use client";

import { useEffect, useState } from "react";
import { AVATAR, DEFAULT_SPEC } from "@/lib/constants";
import type { AvatarGirths, MannequinLook, MannequinSettings } from "@/types/garment3d";
import { mannequinSettingsSchema } from "./mannequinSettingsSchema";

const { chest, waist, hip } = DEFAULT_SPEC.measurements;
/** A new avatar is the size the first garment is drafted in. */
const USUAL_GIRTHS: AvatarGirths = { bust: chest, waist, hip };
const START: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed", girths: USUAL_GIRTHS };

/** The avatar kept in this browser, or null on a first visit, an invalid save or blocked storage. */
function readSaved(): MannequinSettings | null {
  try {
    const raw = window.localStorage.getItem(AVATAR.storageKey);
    const parsed = raw ? mannequinSettingsSchema.safeParse(JSON.parse(raw)) : null;
    return parsed?.success ? { ...parsed.data, girths: parsed.data.girths ?? USUAL_GIRTHS } : null;
  } catch {
    return null;
  }
}

/**
 * The avatar the garment is fitted on: dress form or whole body, how it stands, and its own size and proportions, apart from the
 * garment's. Kept in this browser (read after the page loads, as storage does not exist during server rendering). A torso with or
 * without upper arms belongs to the dress form: switching to the anatomical body shows it whole, with arms.
 */
export function useMannequinSettings() {
  const [mannequin, setMannequin] = useState<MannequinSettings>(START);
  const [isLoaded, setIsLoaded] = useState(false);
  // Apart from the settings: the cloth hangs the same whatever a body is made of, so nothing is draped again.
  const [look, setLook] = useState<MannequinLook>("gloss");

  useEffect(() => {
    const saved = readSaved();
    const timer = window.setTimeout(() => { if (saved) setMannequin(saved); setIsLoaded(true); }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try { window.localStorage.setItem(AVATAR.storageKey, JSON.stringify(mannequin)); } catch { /* storage blocked: the avatar lasts this visit */ }
  }, [mannequin, isLoaded]);

  const changeMannequin = (change: Partial<MannequinSettings>) =>
    setMannequin((current) => {
      const next = { ...current, ...change };
      return next.kind === "body" && next.display !== "none" ? { ...next, display: "full" } : next;
    });
  /** Back to the usual size and figure; the type, display and pose stay. */
  const resetAvatar = () => setMannequin(({ kind, gender, display, pose }) => ({ kind, gender, display, pose, girths: USUAL_GIRTHS }));
  return { mannequin, changeMannequin, resetAvatar, look, setLook, restoreMannequin: setMannequin };
}
