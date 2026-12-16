"use client";

import { useEffect, useState } from "react";
import { savedTopstitchesSchema } from "@/lib/trims/savedTopstitchesSchema";
import { TOPSTITCH } from "@/lib/trims/topstitchSettings";
import type { GarmentKind } from "@/types/pattern";
import type { SavedTopstitches, Topstitch, TopstitchStyle } from "@/types/trims";

const STORAGE_KEY = "uran.studio.topstitch.v1";

function readSaved(): SavedTopstitches | null {
  try {
    const parsed = savedTopstitchesSchema.safeParse(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null"));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/**
 * The garment's topstitches (G3): render only, so they never re-drape the cloth. They belong to the garment they were made on,
 * as the 2D layout does, and are kept in this browser unless a link opened another design (`shouldRestore` false).
 */
export function useTopstitches(kind: GarmentKind, shouldRestore: boolean) {
  const [saved, setSaved] = useState<SavedTopstitches | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  useEffect(() => {
    const restored = shouldRestore ? readSaved() : null;
    const timer = window.setTimeout(() => { if (restored) setSaved(restored); setIsLoaded(true); }, 0);
    return () => window.clearTimeout(timer);
  }, [shouldRestore]);
  useEffect(() => {
    if (!isLoaded) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); } catch { /* storage blocked: the topstitches last this visit */ }
  }, [saved, isLoaded]);
  const stitches = saved?.kind === kind ? saved.stitches : [];
  const update = (next: (current: Topstitch[]) => Topstitch[]) =>
    setSaved((current) => ({ kind, stitches: next(current?.kind === kind ? current.stitches : []) }));
  /** Adds a topstitch, unless the garment has as many as it may; its id, or null. */
  const add = (stitch: Omit<Topstitch, "id">): Topstitch["id"] | null => {
    if (stitches.length >= TOPSTITCH.most) return null;
    const id: Topstitch["id"] = `topstitch-${Math.max(0, ...stitches.map((one) => Number(one.id.slice("topstitch-".length)))) + 1}`;
    update((current) => [...current, { ...stitch, id }]);
    return id;
  };
  const change = (id: string, style: Partial<TopstitchStyle>) => update((current) => current.map((one) => (one.id === id ? { ...one, ...style } : one)));
  const remove = (id: string) => update((current) => current.filter((one) => one.id !== id));
  return { saved, stitches, add, change, remove, restore: setSaved };
}
