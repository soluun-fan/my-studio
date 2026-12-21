"use client";

import { useEffect, useEffectEvent } from "react";

/** While `isOn`, Escape anywhere on the page calls `onEscape`; a field being typed in, or whatever stops the key itself, keeps it. */
export function useEscape(isOn: boolean, onEscape: () => void) {
  const escape = useEffectEvent(onEscape);
  useEffect(() => {
    if (!isOn) return;
    const press = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !(event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [role=dialog]"))) escape();
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [isOn]);
}
