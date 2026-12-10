"use client";

import { useRef } from "react";
import type { ReactNode } from "react";
import type { DeelDraft } from "@/types/deel";
import type { Dictionary } from "@/types/i18n";
import { useCompactScreen } from "../_features/useCompactScreen";
import { useOnScreen } from "../_features/useOnScreen";
import { useReducedMotion } from "../_features/useReducedMotion";
import { useWebGLSupport } from "../_features/useWebGLSupport";
import StoryCanvas from "./StoryCanvas";
import StoryHero from "./StoryHero";

type ClothStoryProps = {
  draft: DeelDraft;
  hero: Dictionary["home"]["hero"];
  text: Dictionary["clothStory"];
  /** Shown instead when the browser cannot draw WebGL. */
  fallback: ReactNode;
};

/** The story's last chapter ("Гүйцээх"): the finished deel, folded from the real OYU cut. */
const FINISHED = 1;

/**
 * The landing hero: one screen with the finished deel (stand collar, энгэр, rod) turning slowly in 3D beside the
 * headline and the way into the pattern generator. The folding steps that led up to it are no longer shown.
 */
export default function ClothStory({ draft, hero, text, fallback }: ClothStoryProps) {
  const reduced = useReducedMotion();
  const webgl = useWebGLSupport();
  const compact = useCompactScreen();
  const { setElement, onScreen } = useOnScreen();
  const progress = useRef(FINISHED);

  if (!webgl) return <>{fallback}</>;

  return (
    <section ref={setElement} aria-labelledby="hero-title" className="night relative">
      <div className="relative h-[100svh] min-h-[640px] overflow-hidden bg-[radial-gradient(ellipse_80%_70%_at_68%_42%,#2b231c_0%,#17140f_55%,#0d0c0a_100%)]">
        <div role="img" aria-label={text.label} className="absolute inset-0">
          <StoryCanvas draft={draft} progress={progress} reduced={reduced} active={onScreen} compact={compact} />
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(13,12,10,0.92)_0%,rgba(13,12,10,0.55)_32%,transparent_55%)] lg:bg-[linear-gradient(90deg,rgba(13,12,10,0.78)_0%,rgba(13,12,10,0.35)_30%,transparent_48%)]"
        />
        <div className="relative mx-auto h-full max-w-[1440px] px-5 sm:px-8 lg:mx-0 lg:w-[44%] lg:max-w-none lg:pl-[max(2rem,calc((100vw-1440px)/2+2rem))]">
          <StoryHero text={hero} story={text} />
        </div>
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent,var(--paper))]" />
    </section>
  );
}
