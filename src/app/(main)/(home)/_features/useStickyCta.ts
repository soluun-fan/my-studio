"use client";

import { useEffect, useState } from "react";

/**
 * Whether the phone's sticky "Get your free pattern" bar shows: once the hero's button has scrolled off the top, and until the
 * closing call to action (`#get-started`) comes into view (it stays hidden from there down).
 */
export function useStickyCta(): boolean {
  const [isShown, setIsShown] = useState(false);
  useEffect(() => {
    const hero = document.querySelector('[data-cta="hero"]'), closing = document.getElementById("get-started");
    if (!hero || !closing) return;
    const place = { isPastHero: false, isBeforeClosing: true };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) place.isPastHero = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        else place.isBeforeClosing = !entry.isIntersecting && entry.boundingClientRect.top > 0;
      }
      setIsShown(place.isPastHero && place.isBeforeClosing);
    });
    observer.observe(hero);
    observer.observe(closing);
    return () => observer.disconnect();
  }, []);
  return isShown;
}
