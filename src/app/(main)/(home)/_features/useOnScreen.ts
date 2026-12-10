"use client";

import { useEffect, useState } from "react";

/** Whether the element is on (or within 100 px of) the screen, so the 3D canvas can sleep when it is not. */
export function useOnScreen() {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [onScreen, setOnScreen] = useState(true);

  useEffect(() => {
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin: "100px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  return { setElement, onScreen };
}
