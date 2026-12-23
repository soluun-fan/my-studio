"use client";

import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { SAVED_DESIGN } from "@/lib/constants";
import type { ViewMode } from "@/types/garment3d";
import { STUDIO_STEPS, type StudioStep } from "./studioSteps";


/** A step kept before the studio was one mode (D-102) also holds `isGuided`: it is read past, so the step still opens. */
const savedSchema = z.object({ step: z.enum(STUDIO_STEPS) });
type Saved = z.infer<typeof savedSchema>;

/** The print step shows the paper pattern; the others the garment in 3D. */
const viewOf = (step: StudioStep): ViewMode => (step === "print" ? "pattern" : "3d");

/**
 * The studio's four steps (style, size, fabric, print), one panel each (D-102: the one mode; Pro mode's tools sit under each
 * step's «Нарийвчилсан»). New visitors start on the first step; the step is kept in this browser. A link that opens a garment
 * (`isLinked`: a ready-made design, a photo or a description) starts on the size step whatever step was kept: its style is chosen,
 * and a visitor must not land on print before giving their measurements (first-visit review, 2026-12-23).
 */
export function useStudioStep(onView: (mode: ViewMode) => void, isLinked = false) {
  const [saved, setSaved] = useState<Saved>({ step: "style" });
  const hasRestored = useRef(false);
  useEffect(() => {
    if (hasRestored.current) return;
    hasRestored.current = true;
    try {
      const found = savedSchema.safeParse(JSON.parse(window.localStorage.getItem(SAVED_DESIGN.stepKey) ?? "null"));
      if (isLinked) window.setTimeout(() => { setSaved({ step: "size" }); onView(viewOf("size")); });
      else if (found.success) window.setTimeout(() => setSaved(found.data));
    } catch {
      // Unreadable storage: the first step.
    }
  }, [isLinked, onView]);
  useEffect(() => {
    try { window.localStorage.setItem(SAVED_DESIGN.stepKey, JSON.stringify(saved)); } catch { /* storage full or blocked */ }
  }, [saved]);

  const goTo = (step: StudioStep) => { setSaved((now) => ({ ...now, step })); onView(viewOf(step)); };
  const index = STUDIO_STEPS.indexOf(saved.step);
  return {
    ...saved,
    index,
    goTo,
    next: () => { if (index < STUDIO_STEPS.length - 1) goTo(STUDIO_STEPS[index + 1]); },
    back: () => { if (index > 0) goTo(STUDIO_STEPS[index - 1]); },
  };
}

export type StudioGuide = ReturnType<typeof useStudioStep>;
