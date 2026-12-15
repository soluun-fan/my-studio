"use client";

import { useEffect, useMemo, useState } from "react";

/**
 * Which of a list of story steps sits in the middle of the screen, for a pinned picture that changes as you scroll.
 * Give `stepRef(index)` as each step's ref.
 */
export function useActiveStep(count: number): { activeIndex: number; stepRef: (index: number) => (element: HTMLElement | null) => void } {
  const [steps, setSteps] = useState<(HTMLElement | null)[]>(() => Array.from({ length: count }, () => null));
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const present = steps.filter((step): step is HTMLElement => step !== null);
    if (present.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActiveIndex(steps.indexOf(visible.target as HTMLElement));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    present.forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, [steps]);

  // One lasting callback per step: a new function each render would make React detach and re-attach it every time.
  const stepRefs = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => (element: HTMLElement | null) =>
        setSteps((current) => (current[index] === element ? current : current.map((step, at) => (at === index ? element : step))))),
    [count],
  );

  return { activeIndex, stepRef: (index) => stepRefs[index] };
}
