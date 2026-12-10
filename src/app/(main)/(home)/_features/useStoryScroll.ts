"use client";

import { useEffect, useRef, useState } from "react";
import { STORY_BEATS } from "./storyBeats";

/** How near (progress) a chapter's mark must be to count as the one being read. */
const READING = 0.07;

/**
 * Reads the page's own scroll through the story section (no hijacking): progress 0..1 into a ref for the 3D scene,
 * the chapter being read, and whether the section is on screen (the canvas sleeps otherwise). `goTo` scrolls the
 * page to a chapter's mark.
 */
export function useStoryScroll(reduced: boolean) {
  const [section, setSection] = useState<HTMLElement | null>(null);
  const progress = useRef(0);
  const [chapter, setChapter] = useState(0);
  const [active, setActive] = useState(true);

  useEffect(() => {
    if (!section) return;
    const read = () => {
      const rect = section.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const at = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0;
      progress.current = at;
      setActive(rect.bottom > -100 && rect.top < window.innerHeight + 100);
      setChapter(STORY_BEATS.chapters.reduce<number>((reading, mark, i) => (at >= mark - READING ? i : reading), 0));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [section]);

  const goTo = (index: number) => {
    if (!section) return;
    const travel = section.offsetHeight - window.innerHeight;
    const top = section.getBoundingClientRect().top + window.scrollY + STORY_BEATS.chapters[index] * travel;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  };

  return { setSection, progress, chapter, active, goTo };
}
