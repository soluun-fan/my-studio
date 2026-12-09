"use client";

import { useState } from "react";

/** Pictures asked of the 3D view so far, whether a turntable film is being made, and whether the last of either could not be made. */
export function useViewCapture() {
  const [count, setCount] = useState(0);
  const [isFilming, setIsFilming] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const ask = () => { setHasFailed(false); setCount((asked) => asked + 1); };
  const film = () => { setHasFailed(false); setIsFilming(true); };
  const filmed = (isMade: boolean) => { setIsFilming(false); setHasFailed(!isMade); };
  return { count, ask, isFilming, film, filmed, hasFailed, fail: () => setHasFailed(true) };
}
