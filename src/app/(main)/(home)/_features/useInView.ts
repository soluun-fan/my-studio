"use client";

import { useEffect, useState } from "react";

/**
 * Reveal-on-scroll state for `data-shown`: undefined until measured (nothing hidden on the server or without JS),
 * "false" while the element is still below the fold, "true" once it has been seen. Uses a callback ref.
 */
export function useInView<T extends Element>(threshold = 0.25) {
  const [node, setNode] = useState<T | null>(null);
  const [shown, setShown] = useState<"true" | "false" | undefined>(undefined);

  useEffect(() => {
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown("true");
          observer.disconnect();
          return;
        }
        setShown((current) => current ?? "false");
      },
      { threshold },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, threshold]);

  return { observe: setNode, shown };
}
