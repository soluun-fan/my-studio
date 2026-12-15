"use client";

import { useCallback, useSyncExternalStore } from "react";
import { SAVED_DESIGN } from "@/lib/constants";
import type { CustomFabric } from "@/types/fabricKit";
import { readCustomFabrics } from "./readCustomFabrics";

const NONE: CustomFabric[] = [];
const listeners = new Set<() => void>();
/** The last list read, kept while storage holds the same text, so React sees one unchanged list between changes. */
let cached: { raw: string | null; fabrics: CustomFabric[] } = { raw: null, fabrics: NONE };

const rawText = () => {
  try {
    return window.localStorage.getItem(SAVED_DESIGN.customFabricsKey);
  } catch {
    return null;
  }
};
const snapshot = () => {
  const raw = rawText();
  if (raw !== cached.raw) cached = { raw, fabrics: raw ? readCustomFabrics() : NONE };
  return cached.fabrics;
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};
const write = (fabrics: CustomFabric[]) => {
  try {
    window.localStorage.setItem(SAVED_DESIGN.customFabricsKey, JSON.stringify(fabrics));
  } catch {
    cached = { raw: cached.raw, fabrics }; // Storage full or blocked: the fabrics stay for this visit.
  }
  listeners.forEach((listener) => listener());
};

/**
 * The user's own fabrics made from test results (plan F6), kept in this browser apart from any design, as a fabric library is,
 * and the same in every open tab. `nextId` numbers the next one, never reusing a number in use.
 */
export function useCustomFabrics() {
  const fabrics = useSyncExternalStore(subscribe, snapshot, () => NONE);
  const save = useCallback((fabric: CustomFabric) => write([...snapshot().filter(({ id }) => id !== fabric.id), fabric]), []);
  const remove = useCallback((id: CustomFabric["id"]) => write(snapshot().filter((fabric) => fabric.id !== id)), []);
  const nextId: CustomFabric["id"] = `custom-${Math.max(0, ...fabrics.map(({ id }) => Number(id.slice(7)))) + 1}`;
  return { fabrics, save, remove, nextId };
}
