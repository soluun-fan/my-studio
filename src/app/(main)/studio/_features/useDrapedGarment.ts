"use client";

import { useEffect, useState } from "react";
import { wearerOf } from "@/lib/garment/wearerOf";
import type { DrapedGarment } from "@/types/drape";
import type { FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { MannequinMesh } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";
import { fetchDrapedGarment } from "./fetchDrapedGarment";
import { fetchMannequin } from "./fetchMannequin";

/** What the garment is draped from: the draft, its cloth and the mannequin it is put on. */
type Fitting = { spec: GarmentSpec; fabric: FabricId; mannequin: MannequinSettings; construction?: "ruffle" };
type Shown = Fitting & { body: MannequinMesh; garment: DrapedGarment | null };

/** Wait (ms) for a dragged slider to rest before asking for a new drape. */
const PAUSE = 180;

/**
 * The garment draped by the server. `scene` is what to draw: the garment last finished together with the body it was draped
 * on, kept until the next one is ready, so cloth is never seen undraped or on a body it was not fitted to. Before the
 * first garment arrives the scene is the bare mannequin (`garment` null), and before that nothing (`body` null).
 */
export function useDrapedGarment(spec: GarmentSpec, fabric: FabricId, mannequin: MannequinSettings, construction?: "ruffle") {
  const [shown, setShown] = useState<Shown | null>(null);
  const [failed, setFailed] = useState<Fitting | null>(null);
  const [attempt, setAttempt] = useState(0);
  const isAsked = (fitting: Fitting | null) => fitting?.spec === spec && fitting.fabric === fabric && fitting.mannequin === mannequin && fitting.construction === construction;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const fitting = { spec, fabric, mannequin, construction };
    const timer = setTimeout(async () => {
      try {
        const coming = fetchDrapedGarment({ spec, fabric, mannequin, construction }, signal);
        // Handled below; a failed mannequin must not leave this one unheard.
        coming.catch(() => undefined);
        const body = await fetchMannequin(wearerOf(spec, mannequin));
        if (signal.aborted) return;
        setShown((current) => (current?.garment ? current : { ...fitting, body, garment: null }));
        const garment = await coming;
        if (signal.aborted) return;
        setShown({ ...fitting, body, garment });
        setFailed(null);
      } catch {
        if (!signal.aborted) setFailed(fitting);
      }
    }, PAUSE);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [spec, fabric, mannequin, construction, attempt]);

  const hasFailed = isAsked(failed);
  const retry = () => { setFailed(null); setAttempt((count) => count + 1); };
  const isFitting = !(isAsked(shown) && shown?.garment) && !hasFailed;
  return { scene: shown ?? { spec, mannequin, body: null, garment: null }, isFitting, hasFailed, retry };
}
