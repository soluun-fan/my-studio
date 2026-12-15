"use client";

import { useEffect, useState } from "react";

/** Whether an element has come into view yet (once true, stays true). Give the returned callback as the element's ref. */
export function useRevealOnScroll(): { isShown: boolean; ref: (element: HTMLElement | null) => void } {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    if (!element || isShown) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setIsShown(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element, isShown]);

  return { isShown, ref: setElement };
}
