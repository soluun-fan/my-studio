"use client";

import { useEffect, useState } from "react";
import type { DrapedGarment } from "@/types/drape";
import type { FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { fetchDrapedTee } from "./fetchDrapedTee";

/** What the garment is draped from: the draft, its cloth and the mannequin it is put on. */
type Fitting = { spec: GarmentSpec; pattern: DraftedPattern; fabric: FabricId; mannequin: MannequinSettings };
type Shown = Fitting & { garment: DrapedGarment };

/** Wait (ms) for a dragged slider to rest before asking for a new drape. */
const PAUSE = 180;

/**
 * The tee draped by the server. `scene` is what to draw: the garment last finished together with the body it was draped
 * on, kept until the next one is ready, so cloth is never seen undraped or on a body it was not fitted to. Before the
 * first garment arrives the scene is the bare mannequin (`garment` null).
 */
export function useDrapedTee(spec: GarmentSpec, pattern: DraftedPattern, fabric: FabricId, mannequin: MannequinSettings) {
  const [shown, setShown] = useState<Shown | null>(null);
  const [failed, setFailed] = useState<Fitting | null>(null);
  const [attempt, setAttempt] = useState(0);
  const isAsked = (fitting: Fitting | null) => fitting?.spec === spec && fitting.fabric === fabric && fitting.mannequin === mannequin;

  useEffect(() => {
    const controller = new AbortController();
    const fitting = { spec, pattern, fabric, mannequin };
    const timer = setTimeout(async () => {
      try {
        const garment = await fetchDrapedTee({ spec, fabric, mannequin }, controller.signal);
        if (controller.signal.aborted) return;
        setShown({ ...fitting, garment });
        setFailed(null);
      } catch {
        if (!controller.signal.aborted) setFailed(fitting);
      }
    }, PAUSE);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [spec, pattern, fabric, mannequin, attempt]);

  const hasFailed = isAsked(failed);
  const retry = () => { setFailed(null); setAttempt((count) => count + 1); };
  return { scene: shown ?? { spec, pattern, mannequin, garment: null }, isFitting: !isAsked(shown) && !hasFailed, hasFailed, retry };
}
