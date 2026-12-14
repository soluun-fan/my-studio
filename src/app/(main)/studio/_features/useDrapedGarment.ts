"use client";

import { useCallback, useEffect, useState } from "react";
import { requestWearer } from "@/lib/garment/requestWearer";
import type { DrapedGarment, DrapeRequest } from "@/types/drape";
import type { FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { MannequinMesh } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";
import { fetchDrapedGarment } from "./fetchDrapedGarment";
import { fetchMannequin } from "@/lib/mannequin/fetchMannequin";

/** What the garment is draped from: the draft, its cloth and the mannequin it is put on. */
type Fitting = { spec: GarmentSpec; fabric: FabricId; mannequin: MannequinSettings; construction?: "ruffle"; under?: DrapeRequest["under"] };
type Shown = Fitting & { body: MannequinMesh; garment: DrapedGarment | null };

/** Wait (ms) for a dragged slider to rest before asking for a new drape. */
const PAUSE = 180;

/**
 * The garment draped by the server. `scene` is what to draw: the garment last finished together with the body it was draped
 * on, kept until the next one is ready, so cloth is never seen undraped or on a body it was not fitted to. Before the
 * first garment arrives the scene is the bare mannequin (`garment` null), and before that nothing (`body` null).
 */
export function useDrapedGarment(spec: GarmentSpec, fabric: FabricId, mannequin: MannequinSettings, construction?: "ruffle", under?: DrapeRequest["under"]) {
  const [shown, setShown] = useState<Shown | null>(null);
  const [failed, setFailed] = useState<Fitting | null>(null);
  const [attempt, setAttempt] = useState(0);
  const isAsked = (fitting: Fitting | null) => fitting?.spec === spec && fitting.fabric === fabric && fitting.mannequin === mannequin && fitting.construction === construction && fitting.under === under;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const fitting = { spec, fabric, mannequin, construction, under };
    const timer = setTimeout(async () => {
      try {
        const coming = fetchDrapedGarment(fitting, signal);
        // Handled below; a failed mannequin must not leave this one unheard.
        coming.catch(() => undefined);
        const body = await fetchMannequin(requestWearer(fitting));
        if (signal.aborted) return;
        // A deel is shown at once at its new measurements (the parametric preview) rather than as the stale drape.
        setShown((current) => (current?.garment && (!spec.deel || (current.spec === spec && current.mannequin === mannequin)) ? current : { ...fitting, body, garment: null }));
        const garment = await coming;
        if (signal.aborted) return;
        setShown({ ...fitting, body, garment });
        setFailed(null);
      } catch {
        if (!signal.aborted) setFailed(fitting);
      }
    }, PAUSE);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [spec, fabric, mannequin, construction, under, attempt]);

  const hasFailed = isAsked(failed);
  const retry = useCallback(() => { setFailed(null); setAttempt((count) => count + 1); }, []);
  const isFitting = !(isAsked(shown) && shown?.garment) && !hasFailed;
  // Until the new body arrives, a deel's changed measurements already show on the last body (no stale drape).
  const isStaleDeel = Boolean(spec.deel) && shown !== null && (shown.spec !== spec || shown.mannequin !== mannequin);
  const scene = shown && isStaleDeel ? { ...shown, spec, garment: null } : shown;
  return { scene: scene ?? { spec, mannequin, body: null, garment: null }, isFitting, hasFailed, retry };
}
