"use client";

import { useEffect, useRef, useState } from "react";
import { outfitWearer } from "@/lib/garment/outfitWearer";
import { wearerOf } from "@/lib/garment/wearerOf";
import { wornOfParts } from "@/lib/garment/wornOfParts";
import type { DrapedPart } from "@/types/drape";
import type { OutfitGarment } from "@/types/outfit";
import type { PieceFabrics } from "@/types/drape";
import type { PieceContacts } from "@/types/layers";
import type { FabricId, FabricTuning } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { CarriedCloth, LivePhase } from "@/types/live";
import type { GarmentSpec } from "@/types/pattern";
import type { SimulationQuality } from "@/types/quality";
import type { DrapeTrims } from "@/types/drapeTrims";
import { hasOnlyNewParts } from "./hasOnlyNewParts";
import { fetchMannequin } from "./fetchMannequin";
import { LiveClothLink } from "./LiveClothLink";

/** An outfit worn underneath (D12) and its finished cloth from the server, which the live garment is sewn over. */
export type LiveWorn = { outfit: OutfitGarment[]; parts: DrapedPart[][] };

/** Wait (ms) for a dragged slider to rest before sewing the garment anew. */
const PAUSE = 250;

/** What the cloth was last left resting on, and whether the user stopped it (else it came to rest while the server drape was ready). */
type Resting = { spec: GarmentSpec; mannequin: MannequinSettings; construction?: "ruffle"; byUser: boolean };

/**
 * Live cloth: the garment is sewn and draped in the browser while you watch, and can be pulled. An edited pattern starts from
 * the cloth as it hangs and settles to its new shape; a new garment or mannequin is sewn from the start; a new fabric only
 * changes how the cloth hangs. `link` is what to draw, null until it is ready.
 *
 * As in CLO, a change shows at once: with `auto.isAllowed`, the live cloth runs by itself while the server drape is on its way
 * (`auto.isFitting`), and hands back to the server's finer garment once that is ready and the live cloth has come to rest.
 * Simulate keeps it running until Stop. In free mode (`auto.isFinal`, plan P4) the live cloth is the garment: it stays once still,
 * and Stop only ends the hands-on run, leaving the cloth where it hangs.
 */
export function useLiveCloth(spec: GarmentSpec, fabric: FabricId, mannequin: MannequinSettings, construction: "ruffle" | undefined, auto: { isFitting: boolean; isAllowed: boolean; isFinal?: boolean }, tuning?: FabricTuning, pieceFabrics?: PieceFabrics, pieceContacts?: PieceContacts, worn?: LiveWorn, quality?: SimulationQuality, trims?: DrapeTrims) {
  const [isManual, setIsManual] = useState(false);
  const [resting, setResting] = useState<Resting | null>(null);
  const isResting = resting?.spec === spec && resting.mannequin === mannequin && resting.construction === construction && (resting.byUser || (!auto.isFitting && !auto.isFinal));
  const [run, setRun] = useState(0);
  const [link, setLink] = useState<LiveClothLink | null>(null);
  const [phase, setPhase] = useState<LivePhase | null>(null);
  // The assembly step being sewn (from 0), for a garment sewn step by step.
  const [stage, setStage] = useState<number | null>(null);
  // A server garment already there (draped ahead, or kept) wins over a preview not yet a garment: it would only flash the pieces
  // being sewn, white and skin-tight, for seconds (2026-12-21). Cloth already falling still hands back once it comes to rest.
  const isUnformed = phase === null || phase === "sewing";
  const isOn = isManual || (auto.isAllowed && !isResting && !(isUnformed && !auto.isFitting && !auto.isFinal));
  const [hasFailed, setHasFailed] = useState(false);
  const newest = useRef({ fabric, tuning, pieceFabrics, pieceContacts, trims });
  // The cloth as it hung when the last run stopped, and on what: a pattern edit on the same mannequin starts from it.
  const hanging = useRef<{ on: string; cloth: CarriedCloth } | null>(null);
  const isFresh = useRef(true);
  // The cloth on screen: through a pattern edit it stays there until the edited cloth is ready to take its place.
  const shown = useRef<LiveClothLink | null>(null);
  const dropShown = () => { shown.current?.stop(); shown.current = null; setLink(null); setPhase(null); setStage(null); };

  useEffect(() => {
    newest.current = { fabric, tuning, pieceFabrics, pieceContacts, trims };
    link?.changeFabric(newest.current);
  }, [link, fabric, tuning, pieceFabrics, pieceContacts, trims]);

  useEffect(() => {
    // Handed back to the server's garment (or stopped): the live cloth stops at once and leaves the screen (it is not drawn while
    // off, see below); its state is cleared just after, so a later run never shows it.
    if (!isOn) {
      shown.current?.stop();
      shown.current = null;
      const clear = setTimeout(() => { setLink(null); setPhase(null); setStage(null); });
      return () => clearTimeout(clear);
    }
    // Cloth cut at another quality (D1) has other points, and pieces put on other arrangement points (C6) must start there: neither is carried over.
    const on = JSON.stringify([mannequin, construction ?? null, worn?.outfit ?? null, quality ?? "normal", spec.arrangement ?? null]);
    const carried = !isFresh.current && hanging.current?.on === on ? hanging.current.cloth : undefined;
    isFresh.current = false;
    let current: LiveClothLink | null = null, isOver = false;
    const rest = (byUser: boolean) => setResting({ spec, mannequin, construction, byUser });
    const show = (made: LiveClothLink) => { shown.current?.stop(); shown.current = made; setLink(made); };
    const isPartBeingSewn = ({ frame, parts }: LiveClothLink) => carried !== undefined && frame?.phase === "sewing" && hasOnlyNewParts(carried.parts, parts);
    const fail = () => { if (!isOver) { setHasFailed(true); dropShown(); setIsManual(false); rest(true); } };
    const timer = setTimeout(async () => {
      if (!carried) dropShown();
      try {
        // Over an outfit (D12), on the outfit's one body, meeting its finished cloth.
        const wearer = worn ? outfitWearer({ spec, fabric: newest.current.fabric, mannequin, outfit: worn.outfit }) : wearerOf(spec, mannequin);
        const [body, relaxed] = await Promise.all([fetchMannequin(wearer), fetchMannequin({ ...wearer, mannequin: { ...wearer.mannequin, pose: "relaxed", armPose: undefined, legPose: undefined } })]);
        if (isOver) return;
        const made = new LiveClothLink({ spec, ...newest.current, wearer, body, relaxed, construction, carried, worn: worn && wornOfParts(worn.parts, "outfit"), quality }, {
          // A part being sewn onto the same garment (the user shapes it): the garment and the part's preview stay on screen until its
          // cloth hangs from the seam, instead of everything coming apart to be sewn again.
          onReady: () => { if (!isPartBeingSewn(made)) show(made); },
          onPhase: (next) => { if (shown.current !== made && !isPartBeingSewn(made)) show(made); setPhase(next); if (next === "still") rest(false); },
          onFail: fail,
          onStage: (next) => { if (shown.current === made || !shown.current) setStage(next); },
        });
        current = made;
      } catch {
        fail();
      }
    }, PAUSE);
    return () => {
      isOver = true;
      clearTimeout(timer);
      const frame = current?.frame;
      // Kept only once sewn: sewing cloth is not yet a garment. Before the new one is ready, what was carried in still is.
      // Cloth on screen stays there; cloth never shown is dropped.
      hanging.current = current && frame && frame.phase !== "sewing" ? { on, cloth: { parts: current.parts, positions: frame.positions.slice() } } : carried ? { on, cloth: carried } : null;
      if (current !== shown.current) current?.stop();
    };
  }, [isOn, run, spec, mannequin, construction, worn, quality]);

  useEffect(() => () => shown.current?.stop(), []);

  const start = () => { setHasFailed(false); isFresh.current = true; setIsManual(true); setRun((count) => count + 1); };
  const stop = () => { if (auto.isFinal && isOn) return setIsManual(false); dropShown(); setIsManual(false); setResting({ spec, mannequin, construction, byUser: true }); };
  // While the cloth is not on, nothing of it is drawn, whatever a late frame left behind.
  const nextStage = () => shown.current?.nextStage();
  return { isOn, isManual, link: isOn ? link : null, phase: isOn ? phase : null, stage: isOn ? stage : null, hasFailed, start, stop, nextStage };
}
