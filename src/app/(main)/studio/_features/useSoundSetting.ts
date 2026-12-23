"use client";

import { useSyncExternalStore } from "react";

/** Browser storage key of the «Амьдаар оёх» sound choice. */
const KEY = "uran.sewingSound";
const listeners = new Set<() => void>();

const read = () => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

/** Whether «Амьдаар оёх» is heard (on unless turned off), kept in browser storage, and the toggle. */
export function useSoundSetting(): { isOn: boolean; toggle: () => void } {
  const isOn = useSyncExternalStore(subscribe, read, () => true);
  const toggle = () => {
    try { localStorage.setItem(KEY, isOn ? "off" : "on"); } catch { /* storage refused: the choice lasts this visit only */ }
    listeners.forEach((listener) => listener());
  };
  return { isOn, toggle };
}
