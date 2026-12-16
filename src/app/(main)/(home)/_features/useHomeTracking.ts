"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

const DEPTHS = [25, 50, 75, 100];

/**
 * The home page's measurements: `cta_click` for any click on a [data-cta] link, `scroll_depth` once at 25/50/75/100 %, and
 * `section_view` once per [data-section] when at least a third of it (or of the screen) comes into view.
 */
export function useHomeTracking(): void {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const cta = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-cta]") : null;
      if (cta?.dataset.cta) track("cta_click", { cta: cta.dataset.cta });
    };
    const reached = new Set<number>();
    const onScroll = () => {
      const root = document.documentElement;
      const share = ((window.scrollY + window.innerHeight) / root.scrollHeight) * 100;
      for (const depth of DEPTHS) {
        if (share + 0.5 < depth || reached.has(depth)) continue;
        reached.add(depth);
        track("scroll_depth", { percent: depth });
      }
    };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const isSeen = entry.intersectionRatio >= 0.33 || entry.intersectionRect.height >= window.innerHeight / 3;
        if (!entry.isIntersecting || !isSeen || !(entry.target instanceof HTMLElement)) continue;
        track("section_view", { section: entry.target.dataset.section ?? "" });
        observer.unobserve(entry.target);
      }
    }, { threshold: [0, 0.33, 0.66, 1] });
    document.querySelectorAll("[data-section]").forEach((section) => observer.observe(section));
    document.addEventListener("click", onClick);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      observer.disconnect();
      document.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
}
