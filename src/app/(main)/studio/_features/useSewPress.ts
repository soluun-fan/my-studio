"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

/**
 * «Оёдлыг эхлэх» never lost (2026-12-24): pressed while the garment cannot be sewn yet (an outfit under it not draped), the press
 * waits and the sewing starts by itself once it can. `isWaiting` while it waits; the user's stop calls it off.
 */
export function useSewPress(canSew: boolean, start: () => void) {
  // The press that waits (a count, so each is started once), or null.
  const [waiting, setWaiting] = useState<number | null>(null);
  const started = useRef<number | null>(null), presses = useRef(0);
  const startNow = useEffectEvent(start);
  useEffect(() => {
    if (waiting === null || !canSew || started.current === waiting) return;
    started.current = waiting;
    startNow();
  }, [waiting, canSew]);
  const press = () => {
    if (canSew) { setWaiting(null); start(); return; }
    presses.current += 1;
    setWaiting(presses.current);
  };
  const callOff = () => setWaiting(null);
  return { press, isWaiting: waiting !== null && !canSew, callOff };
}
