"use client";

import { useEffect, useState } from "react";
import { AVATAR } from "@/lib/constants";
import type { AvatarGirths, MannequinGender, MannequinLook, MannequinSettings } from "@/types/garment3d";
import { DISPLAY_FIGURES } from "./displayFigures";
import { mannequinSettingsSchema } from "./mannequinSettingsSchema";

const START: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed", ...DISPLAY_FIGURES.female };
/** The size every new avatar had before a woman started as a display mannequin (2026-12-15): a save still on it was never sized by hand. */
const OLD_START: AvatarGirths = { bust: 96, waist: 82, hip: 98 };

const isSame = (girths: AvatarGirths | undefined, other: AvatarGirths) => !!girths && girths.bust === other.bust && girths.waist === other.waist && girths.hip === other.hip;
/** A figure still on its gender's starting size is still that gender's display figure. */
const isUntouched = ({ gender, girths, height }: MannequinSettings, start = DISPLAY_FIGURES[gender]) => isSame(girths, start.girths) && height === start.height;

/** The avatar kept in this browser, or null on a first visit, an invalid save or blocked storage. */
function readSaved(): MannequinSettings | null {
  try {
    const raw = window.localStorage.getItem(AVATAR.storageKey);
    const parsed = raw ? mannequinSettingsSchema.safeParse(JSON.parse(raw)) : null;
    if (!parsed?.success) return null;
    const saved = parsed.data, figure = DISPLAY_FIGURES[saved.gender];
    const isOldStart = saved.gender === "female" && saved.height === undefined && !saved.details && (!saved.girths || isSame(saved.girths, OLD_START));
    return isOldStart || !saved.girths ? { ...saved, ...figure } : saved;
  } catch {
    return null;
  }
}

/** The display figure of `gender`: whatever another figure had set and this one has not is cleared. */
const displayFigure = (gender: MannequinGender) => ({ height: undefined, muscle: undefined, details: undefined, ...DISPLAY_FIGURES[gender] });

/**
 * The avatar the garment is fitted on: dress form or whole body, how it stands, and its own size and proportions, apart from the
 * garment's. Kept in this browser (read after the page loads, as storage does not exist during server rendering). A torso with or
 * without upper arms belongs to the dress form: switching to the anatomical body shows it whole, with arms. Switching gender on a
 * figure nobody has sized brings the other gender's display figure.
 */
export function useMannequinSettings() {
  const [mannequin, setMannequin] = useState<MannequinSettings>(START);
  const [isLoaded, setIsLoaded] = useState(false);
  // Apart from the settings: the cloth hangs the same whatever a body is made of, so nothing is draped again.
  const [look, setLook] = useState<MannequinLook>("shop");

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
      const isNewGender = change.gender !== undefined && change.gender !== current.gender && change.girths === undefined && isUntouched(current);
      const next = isNewGender ? { ...current, ...change, ...displayFigure(change.gender!) } : { ...current, ...change };
      return next.kind === "body" && next.display !== "none" ? { ...next, display: "full" } : next;
    });
  /** Back to the display figure; the type, gender, display and pose stay. */
  const resetAvatar = () => setMannequin(({ kind, gender, display, pose }) => ({ kind, gender, display, pose, ...displayFigure(gender) }));
  return { mannequin, changeMannequin, resetAvatar, look, setLook, restoreMannequin: setMannequin };
}
