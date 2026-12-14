"use client";

import { useSyncExternalStore } from "react";

const KEY = "uran.theme";
const CHANGED = "uran-theme-changed";

const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
};
const readDark = () => {
  try {
    return localStorage.getItem(KEY) !== "light";
  } catch {
    return true;
  }
};

/**
 * Workspace theme. Dark graphite is the default, as in CAD tools; the person's choice is remembered in this browser. The `light`
 * class goes on the `.uran` root, not <html>.
 */
export function useTheme() {
  const isDark = useSyncExternalStore(subscribe, readDark, () => true);
  const toggleTheme = () => {
    try {
      localStorage.setItem(KEY, isDark ? "light" : "dark");
    } catch {
      // Storage refused (private mode): the workspace stays in its default theme.
    }
    window.dispatchEvent(new Event(CHANGED));
  };
  return { isDark, toggleTheme };
}
