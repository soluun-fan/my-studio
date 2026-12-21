"use client";

import { useEffect } from "react";
import { currentPhotoRun } from "./currentPhotoRun";
import { sendJourneyEvent } from "./sendJourneyEvent";

/**
 * In the studio: reports once that the photo it was opened from reached a step (`isReached`). A studio opened any other way
 * (a preset, a saved design, a link without `photo=1`) reports nothing.
 */
export function usePhotoStep(name: "image_generated" | "pattern_generated" | "generation_failed", isReached: boolean): void {
  useEffect(() => {
    if (!isReached || new URLSearchParams(window.location.search).get("photo") !== "1") return;
    const runId = currentPhotoRun();
    if (!runId) return;
    void sendJourneyEvent(name === "generation_failed" ? { name, runId, detail: "drape" } : { name, runId });
  }, [name, isReached]);
}
