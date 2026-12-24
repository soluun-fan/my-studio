"use client";

import { useEffect, useRef, useState } from "react";
import { SAVED_DESIGN } from "@/lib/constants";
import type { ViewMode } from "@/types/garment3d";
import { readStepParam } from "./readStepParam";
import { stepViewOf } from "./stepViewOf";
import { STUDIO_STEPS, type StudioStep } from "./studioSteps";

/** The step kept in this browser: `{ step }` (one from before D-102 also holds `isGuided`, read past). */
const storedStep = (): StudioStep | null => {
  const stored: unknown = JSON.parse(window.localStorage.getItem(SAVED_DESIGN.stepKey) ?? "null");
  return stored && typeof stored === "object" && "step" in stored ? readStepParam(stored.step) : null;
};

/** The step in the address bar (`?step=`), the other parameters kept, so a reload or a shared link opens the same step. */
const showInAddress = (step: StudioStep) => {
  const url = new URL(window.location.href);
  if (url.searchParams.get("step") === step) return;
  url.searchParams.set("step", step);
  window.history.replaceState(window.history.state, "", url);
};

/**
 * The studio's five steps (D-103: style, size, pattern, sew, print), one panel each; each step opens on its own view (`stepViewOf`),
 * and the 3D · Pattern · Both switch still changes it. A `?step=` link opens that step; otherwise a link that opens a garment
 * (`isLinked`: a ready-made design, a photo or a description) starts on Size, its style being chosen (first-visit review, 2026-12-23);
 * otherwise the step kept in this browser, else the first. `editPattern` goes back to the pattern step with its 2D tools open
 * (`editRequest` counts the asks).
 */
export function useStudioStep(onView: (mode: ViewMode) => void, isLinked = false) {
  const [step, setStep] = useState<StudioStep>("style");
  const [editRequest, setEditRequest] = useState(0);
  /** Step 3 shows the pieces on the fabric first; «Хэсгээр» and every way into the 2D tools show the pattern sheet. */
  const [isOnFabric, setIsOnFabric] = useState(true);
  const [hasRestored, setHasRestored] = useState(false);
  const isRestoring = useRef(false);
  useEffect(() => {
    if (isRestoring.current) return;
    isRestoring.current = true;
    let found: StudioStep | null = null, isLink = false;
    try {
      const linked = readStepParam(new URL(window.location.href).searchParams.get("step"));
      isLink = Boolean(linked) || isLinked;
      found = linked ?? (isLinked ? "size" : storedStep());
    } catch {
      // Unreadable storage: the first step.
    }
    window.setTimeout(() => {
      if (found) setStep(found);
      if (found && isLink) onView(stepViewOf(found));
      setHasRestored(true);
    });
  }, [isLinked, onView]);
  useEffect(() => {
    if (!hasRestored) return;
    try { window.localStorage.setItem(SAVED_DESIGN.stepKey, JSON.stringify({ step })); } catch { /* storage full or blocked */ }
    showInAddress(step);
  }, [step, hasRestored]);

  const goTo = (next: StudioStep) => { setStep(next); setIsOnFabric(true); onView(stepViewOf(next)); };
  const index = STUDIO_STEPS.indexOf(step);
  return {
    step,
    index,
    goTo,
    editRequest,
    isOnFabric,
    setIsOnFabric,
    editPattern: () => { goTo("pattern"); setIsOnFabric(false); setEditRequest((count) => count + 1); },
    next: () => { if (index < STUDIO_STEPS.length - 1) goTo(STUDIO_STEPS[index + 1]); },
    back: () => { if (index > 0) goTo(STUDIO_STEPS[index - 1]); },
  };
}

export type StudioGuide = ReturnType<typeof useStudioStep>;
