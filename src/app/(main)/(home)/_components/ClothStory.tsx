"use client";

import type { CSSProperties, ReactNode } from "react";
import type { DeelDraft } from "@/types/deel";
import type { Dictionary } from "@/types/i18n";
import { HERO_DISPLAY } from "../_features/heroDisplay";
import { useCompactScreen } from "../_features/useCompactScreen";
import { useOnScreen } from "../_features/useOnScreen";
import { useReducedMotion } from "../_features/useReducedMotion";
import { useWebGLSupport } from "../_features/useWebGLSupport";
import DeelDisplayCanvas from "./DeelDisplayCanvas";
import StoryHero from "./StoryHero";

type ClothStoryProps = {
  draft: DeelDraft;
  hero: Dictionary["home"]["hero"];
  action: string;
  text: Dictionary["clothStory"];
  colours: Dictionary["homeFeatures"]["fitting"]["colours"];
  /** Shown instead when the browser cannot draw WebGL. */
  fallback: ReactNode;
};

/**
 * The landing hero: three finished deels (Mongolian red, royal blue, ivory) folded in 3D from the real OYU cut, hung
 * like a gallery behind the headline and the way into the generator.
 */
export default function ClothStory({ draft, hero, action, text, colours, fallback }: ClothStoryProps) {
  const reduced = useReducedMotion();
  const webgl = useWebGLSupport();
  const compact = useCompactScreen();
  const { setElement, onScreen } = useOnScreen();

  if (!webgl) return <>{fallback}</>;

  return (
    <section ref={setElement} aria-labelledby="hero-title" className="night relative">
      <div className="relative h-[100svh] min-h-[680px] overflow-hidden bg-[radial-gradient(ellipse_75%_70%_at_66%_40%,#2a2019_0%,#16120e_55%,#0b0a09_100%)]">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[12%] h-[60%] bg-[radial-gradient(ellipse_45%_55%_at_68%_50%,rgba(200,163,92,0.14),transparent_70%)]" />
        <div role="img" aria-label={text.label} className="appear absolute inset-0" style={{ "--delay": "0.35s" } as CSSProperties}>
          <DeelDisplayCanvas draft={draft} deels={HERO_DISPLAY.deels} framing={HERO_DISPLAY.framing} reduced={reduced} active={onScreen} compact={compact} />
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(11,10,9,0.95)_0%,rgba(11,10,9,0.6)_34%,transparent_58%)] lg:bg-[linear-gradient(90deg,rgba(11,10,9,0.85)_0%,rgba(11,10,9,0.4)_30%,transparent_46%),linear-gradient(0deg,rgba(11,10,9,0.6)_0%,transparent_22%)]"
        />
        <div className="relative mx-auto h-full max-w-[1440px] px-5 sm:px-8 lg:mx-0 lg:w-[46%] lg:max-w-none lg:pl-[max(2rem,calc((100vw-1440px)/2+2rem))]">
          <StoryHero text={hero} action={action} note={text.note} colours={colours} />
        </div>
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent,var(--paper))]" />
    </section>
  );
}
