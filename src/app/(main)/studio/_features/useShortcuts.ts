"use client";

import { useEffect } from "react";

/** Keys typed into a field are text, not tool shortcuts. */
const isTyping = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName));

/**
 * Single-key tool shortcuts, as in CLO (Space simulates): `keys` maps a key (`event.key`, lower case; " " for Space) to its tool.
 * Off while typing or with a modifier held, so the browser's own shortcuts still work.
 */
export function useShortcuts(keys: Record<string, () => void>) {
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return;
      const tool = keys[event.key.toLowerCase()];
      if (!tool) return;
      event.preventDefault();
      tool();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [keys]);
}
