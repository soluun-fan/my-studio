"use client";

import { useEffect, useState } from "react";
import { savedButtonsSchema } from "@/lib/trims/savedButtonsSchema";
import type { Button, Buttonhole, SavedButtons } from "@/types/buttons";
import type { GarmentKind } from "@/types/pattern";

const STORAGE_KEY = "uran.studio.buttons.v1";
/** Most buttons, and most buttonholes, a garment keeps (as the schema allows). */
const MOST = 60;

function readSaved(): SavedButtons | null {
  try {
    const parsed = savedButtonsSchema.safeParse(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null"));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

const nextId = <Prefix extends string>(prefix: Prefix, ids: string[]) => `${prefix}${Math.max(0, ...ids.map((id) => Number(id.slice(prefix.length)))) + 1}` as `${Prefix}${number}`;

/**
 * The garment's buttons and buttonholes (G1). They belong to the garment they were made on, as topstitches do, and are kept in
 * this browser unless a link opened another design (`shouldRestore` false). Removing a buttonhole unbuttons its button.
 */
export function useButtons(kind: GarmentKind, shouldRestore: boolean) {
  const [saved, setSaved] = useState<SavedButtons | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  useEffect(() => {
    const restored = shouldRestore ? readSaved() : null;
    const timer = window.setTimeout(() => { if (restored) setSaved(restored); setIsLoaded(true); }, 0);
    return () => window.clearTimeout(timer);
  }, [shouldRestore]);
  useEffect(() => {
    if (!isLoaded) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); } catch { /* storage blocked: they last this visit */ }
  }, [saved, isLoaded]);
  const mine = saved?.kind === kind ? saved : { kind, buttons: [], holes: [] };
  const update = (next: (current: SavedButtons) => SavedButtons) => setSaved((current) => next(current?.kind === kind ? current : { kind, buttons: [], holes: [] }));
  const addButton = (button: Omit<Button, "id">): Button["id"] | null => {
    if (mine.buttons.length >= MOST) return null;
    const id = nextId("button-", mine.buttons.map(({ id }) => id));
    update((current) => ({ ...current, buttons: [...current.buttons, { ...button, id }] }));
    return id;
  };
  const addHole = (hole: Omit<Buttonhole, "id">): Buttonhole["id"] | null => {
    if (mine.holes.length >= MOST) return null;
    const id = nextId("buttonhole-", mine.holes.map(({ id }) => id));
    update((current) => ({ ...current, holes: [...current.holes, { ...hole, id }] }));
    return id;
  };
  const changeButton = (id: string, change: Partial<Omit<Button, "id">>) => update((current) => ({ ...current, buttons: current.buttons.map((one) => (one.id === id ? { ...one, ...change } : one)) }));
  const changeHole = (id: string, change: Partial<Omit<Buttonhole, "id">>) => update((current) => ({ ...current, holes: current.holes.map((one) => (one.id === id ? { ...one, ...change } : one)) }));
  /** Buttons `buttonId` through `holeId` (one button per hole: another button in that hole lets go), or unbuttons it. */
  const link = (buttonId: string, holeId?: Buttonhole["id"]) => update((current) => ({ ...current, buttons: current.buttons.map((one) =>
    one.id === buttonId ? { ...one, holeId } : holeId && one.holeId === holeId ? { ...one, holeId: undefined } : one) }));
  const remove = (id: string) => update((current) => ({
    ...current, holes: current.holes.filter((one) => one.id !== id),
    buttons: current.buttons.filter((one) => one.id !== id).map((one) => (one.holeId === id ? { ...one, holeId: undefined } : one)),
  }));
  return { saved, buttons: mine.buttons, holes: mine.holes, addButton, addHole, changeButton, changeHole, link, remove, restore: setSaved };
}
