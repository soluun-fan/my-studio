"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(max-width: 1023px), (pointer: coarse)";

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

/** True on phones, small tablets and touch screens: the 3D story draws a coarser cloth there. */
export function useCompactScreen(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
