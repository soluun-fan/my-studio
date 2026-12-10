"use client";

import type { ReactNode } from "react";
import type { DeelDraft } from "@/types/deel";
import type { Dictionary } from "@/types/i18n";
import { STORY_BEATS } from "../_features/storyBeats";
import type { StoryMeasure } from "../_features/storyMeasures";
import { useCompactScreen } from "../_features/useCompactScreen";
import { useReducedMotion } from "../_features/useReducedMotion";
import { useStoryScroll } from "../_features/useStoryScroll";
import { useWebGLSupport } from "../_features/useWebGLSupport";
import StoryCanvas from "./StoryCanvas";
import StoryChapter from "./StoryChapter";
import StoryFinale from "./StoryFinale";
import StoryHero from "./StoryHero";
import StoryMeasureTable from "./StoryMeasureTable";
import StoryRail from "./StoryRail";

type ClothStoryProps = {
  draft: DeelDraft;
  measures: StoryMeasure[];
  hero: Dictionary["home"]["hero"];
  text: Dictionary["clothStory"];
  /** Shown instead when the browser cannot draw WebGL. */
  fallback: ReactNode;
};

/** Height of the pinned stretch, in screens: one screen of scrolling per chapter, roughly. */
const SCREENS = 7.2;

/**
 * The landing hero as one continuous film: a sticky full-screen 3D stage where the real OYU deel is folded, drawn,
 * cut, opened and folded into a garment as the visitor scrolls the page normally (no hijacking; backwards reverses
 * it). The words scroll past beside it; headline and actions are there on the first screen.
 */
export default function ClothStory({ draft, measures, hero, text, fallback }: ClothStoryProps) {
  const reduced = useReducedMotion();
  const webgl = useWebGLSupport();
  const { setSection, progress, chapter, active, goTo } = useStoryScroll(reduced);
  const compact = useCompactScreen();

  if (!webgl) return <>{fallback}</>;
  const place = (mark: number) => ({ top: `calc(${mark} * ${SCREENS - 1} * 100svh)` });

  return (
    <section ref={setSection} aria-label={text.label} className="night relative" style={{ height: `${SCREENS * 100}svh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-[radial-gradient(ellipse_80%_70%_at_68%_42%,#2b231c_0%,#17140f_55%,#0d0c0a_100%)]">
        <div aria-hidden className="absolute inset-0">
          <StoryCanvas draft={draft} progress={progress} reduced={reduced} active={active} compact={compact} />
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(13,12,10,0.92)_0%,rgba(13,12,10,0.55)_32%,transparent_55%)] lg:bg-[linear-gradient(90deg,rgba(13,12,10,0.78)_0%,rgba(13,12,10,0.35)_30%,transparent_48%)]"
        />
        <StoryRail label={text.rail} names={text.railNames} current={chapter} onPick={goTo} />
        <p aria-hidden className="absolute top-20 right-4 font-tech text-[11px] tracking-[0.12em] text-ink-3 uppercase lg:hidden">
          {text.railNames[chapter]}
        </p>
      </div>

      <div className="pointer-events-none absolute inset-0">
        {STORY_BEATS.chapters.map((mark, index) => (
          <div
            key={mark}
            data-reading={index === chapter}
            className="absolute inset-x-0 h-[100svh] transition-opacity duration-500 data-[reading=false]:opacity-0 motion-reduce:transition-none"
            style={place(mark)}
          >
            <div className="pointer-events-auto mx-auto h-full max-w-[1440px] px-5 sm:px-8 lg:mx-0 lg:w-[44%] lg:max-w-none lg:pl-[max(2rem,calc((100vw-1440px)/2+2rem))]">
              {index === 0 && <StoryHero text={hero} story={text} />}
              {index > 0 && index <= text.chapters.length && (
                <StoryChapter {...text.chapters[index - 1]}>
                  {index === 2 && <StoryMeasureTable measures={measures} rules={text.rules} unit={text.unit} />}
                </StoryChapter>
              )}
              {index === STORY_BEATS.chapters.length - 1 && <StoryFinale text={text} />}
            </div>
          </div>
        ))}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent,var(--paper))]" />
    </section>
  );
}
