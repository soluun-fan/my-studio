"use client";

import { useEffect, useState } from "react";
import { outfitWearer } from "@/lib/garment/outfitWearer";
import { requestWearer } from "@/lib/garment/requestWearer";
import type { DrapedGarment, DrapeRequest, PieceFabrics } from "@/types/drape";
import type { PieceContacts } from "@/types/layers";
import type { FabricId, FabricTuning } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { MannequinMesh } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";
import type { SimulationQuality } from "@/types/quality";
import { reportActivity } from "@/lib/activity/reportActivity";
import { DrapeTooLongError } from "./DrapeTooLongError";
import { fetchDrapedGarment } from "./fetchDrapedGarment";
import { fetchMannequin } from "./fetchMannequin";

/** What the garment is draped from: the draft, its cloth and the mannequin it is put on. */
type Fitting = { spec: GarmentSpec; fabric: FabricId; tuning?: FabricTuning; pieceFabrics?: PieceFabrics; pieceContacts?: PieceContacts; mannequin: MannequinSettings; construction?: "ruffle"; under?: DrapeRequest["under"]; outfit?: DrapeRequest["outfit"]; quality?: SimulationQuality; trims?: DrapeRequest["trims"] };
type Shown = Fitting & { body: MannequinMesh; garment: DrapedGarment | null };

/**
 * Wait (ms) for edits to rest before asking for a new drape: a slider dragged, or several quick clicks (flip, turn, Longer), are one
 * request, so the server is not asked for garments that are already out of date (it answered 429 to a few quick edits at 180 ms).
 */
const PAUSE = 600;

/**
 * The garment draped by the server. `scene` is what to draw: the garment last finished together with the body it was draped
 * on, kept until the next one is ready, so cloth is never seen undraped or on a body it was not fitted to. Before the
 * first garment arrives the scene is the bare mannequin (`garment` null), and before that nothing (`body` null).
 *
 * In free mode (`isFree`, plan P4) only the mannequin is fetched (built in this browser): the live cloth is the garment, and the
 * server drapes this fitting only once `askFine` is called; a later edit returns to the live cloth.
 */
export function useDrapedGarment(spec: GarmentSpec, fabric: FabricId, mannequin: MannequinSettings, construction?: "ruffle", under?: DrapeRequest["under"], tuning?: FabricTuning, pieceFabrics?: PieceFabrics, pieceContacts?: PieceContacts, outfit?: DrapeRequest["outfit"], isFree = false, quality?: SimulationQuality, trims?: DrapeRequest["trims"]) {
  const [shown, setShown] = useState<Shown | null>(null);
  const [failed, setFailed] = useState<Fitting | null>(null);
  /** The last failure was the server's time limit, not a break: the studio suggests a coarser quality. */
  const [isTooLong, setIsTooLong] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [fineAsked, setFineAsked] = useState<Fitting | null>(null);
  const isAsked = (fitting: Fitting | null) => fitting?.spec === spec && fitting.fabric === fabric && fitting.tuning === tuning && fitting.pieceFabrics === pieceFabrics && fitting.pieceContacts === pieceContacts && fitting.mannequin === mannequin && fitting.construction === construction && fitting.under === under && fitting.outfit === outfit && fitting.quality === quality && fitting.trims === trims;
  const isServer = !isFree || isAsked(fineAsked);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const fitting = { spec, fabric, tuning, pieceFabrics, pieceContacts, mannequin, construction, under, outfit, quality, ...(trims ? { trims } : {}) };
    const timer = setTimeout(async () => {
      try {
        if (!isServer) {
          const body = await fetchMannequin(requestWearer(fitting));
          if (!signal.aborted) setShown({ ...fitting, body, garment: null });
          return;
        }
        const coming = fetchDrapedGarment(fitting, signal);
        // Handled below; a failed mannequin must not leave this one unheard.
        coming.catch(() => undefined);
        // An outfit is worn on one body that every garment of it fits (trousers give it legs).
        const body = await fetchMannequin(outfit?.length ? outfitWearer(fitting) : requestWearer(fitting));
        if (signal.aborted) return;
        setShown((current) => (current?.garment ? current : { ...fitting, body, garment: null }));
        const garment = await coming;
        if (signal.aborted) return;
        setShown({ ...fitting, body, garment });
        setFailed(null);
        // The member now sees their garment in 3D (counted for the admin's analytics; never in the way).
        reportActivity("preview_3d").catch(() => undefined);
      } catch (error) {
        if (signal.aborted) return;
        setIsTooLong(error instanceof DrapeTooLongError);
        setFailed(fitting);
      }
    }, PAUSE);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [spec, fabric, tuning, pieceFabrics, pieceContacts, mannequin, construction, under, outfit, quality, trims, attempt, isServer]);

  const hasFailed = isServer && isAsked(failed);
  const retry = () => { setFailed(null); setAttempt((count) => count + 1); };
  const isFitting = isServer && !(isAsked(shown) && shown?.garment) && !hasFailed;
  const askFine = () => setFineAsked({ spec, fabric, tuning, pieceFabrics, pieceContacts, mannequin, construction, under, outfit, quality, trims });
  return { scene: shown ?? { spec, mannequin, body: null, garment: null, outfit: undefined }, isFitting, hasFailed, isTooLong: hasFailed && isTooLong, retry, isServer, askFine };
}
