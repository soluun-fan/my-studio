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
import { ClothOnScreen } from "./ClothOnScreen";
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
export function useLiveCloth(spec: GarmentSpec, fabric: FabricId, mannequin: MannequinSettings, construction: "ruffle" | undefined, auto: { isFitting: boolean; isAllowed: boolean; isFinal?: boolean; isQuiet?: boolean }, tuning?: FabricTuning, pieceFabrics?: PieceFabrics, pieceContacts?: PieceContacts, worn?: LiveWorn, quality?: SimulationQuality, trims?: DrapeTrims) {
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
  // «Оёдлыг эхлэх» was pressed and its sewing is not on screen yet.
  const [isPreparing, setIsPreparing] = useState(false);
  const newest = useRef({ fabric, tuning, pieceFabrics, pieceContacts, trims });
  // Quiet (Size and Try sewing, 2026-12-24): a change is worked out out of sight and the garment on screen stays until the new
  // one is sewn and still, then takes its place; a run the user starts is always seen.
  const isQuiet = Boolean(auto.isQuiet) && !isManual, mode = useRef({ isQuiet, isManual });
  // The cloth as it hung when the last run stopped, and on what: a pattern edit on the same mannequin starts from it.
  const hanging = useRef<{ on: string; cloth: CarriedCloth } | null>(null);
  const isFresh = useRef(true);
  // The cloth on screen (through a pattern edit it stays there until the edited cloth is ready to take its place), and the last at rest.
  const [screen] = useState(() => new ClothOnScreen());
  const dropShown = () => { screen.show(null); setLink(null); setPhase(null); setStage(null); };

  useEffect(() => { mode.current = { isQuiet, isManual }; }, [isQuiet, isManual]);

  useEffect(() => {
    newest.current = { fabric, tuning, pieceFabrics, pieceContacts, trims };
    link?.changeFabric(newest.current);
  }, [link, fabric, tuning, pieceFabrics, pieceContacts, trims]);

  useEffect(() => {
    // Handed back to the server's garment (or stopped): the live cloth stops at once and leaves the screen (it is not drawn while
    // off, see below); its state is cleared just after, so a later run never shows it.
    if (!isOn) {
      screen.clear();
      const clear = setTimeout(() => { setLink(null); setPhase(null); setStage(null); });
      return () => clearTimeout(clear);
    }
    // Cloth cut at another quality (D1) has other points, and pieces put on other arrangement points (C6) must start there: neither is carried over.
    const on = JSON.stringify([mannequin, construction ?? null, worn?.outfit ?? null, quality ?? "normal", spec.arrangement ?? null]);
    const carried = !isFresh.current && hanging.current?.on === on ? hanging.current.cloth : undefined;
    isFresh.current = false;
    let current: LiveClothLink | null = null, isOver = false;
    const rest = (byUser: boolean) => setResting({ spec, mannequin, construction, byUser });
    const show = (made: LiveClothLink) => { screen.show(made); setLink(made); setIsPreparing(false); };
    const isPartBeingSewn = ({ frame, parts }: LiveClothLink) => carried !== undefined && frame?.phase === "sewing" && hasOnlyNewParts(carried.parts, parts);
    const clearShown = () => { screen.show(null); setLink(null); setPhase(null); setStage(null); };
    const fail = () => { if (!isOver) { setHasFailed(true); setIsPreparing(false); clearShown(); setIsManual(false); rest(true); } };
    const timer = setTimeout(async () => {
      // Out of sight, or the user's own run: what is on screen stays until the new cloth takes its place.
      const { isQuiet: isHidden, isManual: isUsers } = mode.current;
      if (!carried && !isHidden && !isUsers) clearShown();
      try {
        // Over an outfit (D12), on the outfit's one body, meeting its finished cloth.
        const wearer = worn ? outfitWearer({ spec, fabric: newest.current.fabric, mannequin, outfit: worn.outfit }) : wearerOf(spec, mannequin);
        const [body, relaxed] = await Promise.all([fetchMannequin(wearer), fetchMannequin({ ...wearer, mannequin: { ...wearer.mannequin, pose: "relaxed", armPose: undefined, legPose: undefined } })]);
        if (isOver) return;
        const made = new LiveClothLink({ spec, ...newest.current, wearer, body, relaxed, construction, carried, worn: worn && wornOfParts(worn.parts, "outfit"), quality }, {
          // A part being sewn onto the same garment (the user shapes it): the garment and the part's preview stay on screen until its
          // cloth hangs from the seam, instead of everything coming apart to be sewn again.
          onReady: () => { if (!isHidden && !isPartBeingSewn(made)) show(made); },
          onPhase: (next) => {
            if (isHidden && next !== "still") return;
            if (screen.shown !== made && !isPartBeingSewn(made)) show(made);
            setPhase(next);
            if (next === "still") { screen.keep(made, spec, mannequin); rest(false); }
          },
          onFail: fail,
          onStage: (next) => { if (screen.shown === made || (!screen.shown && !isHidden)) setStage(next); },
        }, isHidden);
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
      screen.letGo(current);
    };
  }, [isOn, run, spec, mannequin, construction, worn, quality, screen]);

  useEffect(() => () => screen.clear(), [screen]);

  // The run on screen halts at once: sewing on unseen to 7/7, it seemed to start over by itself when the new one took its place at 1/7.
  const start = () => { screen.freeze(); setStage(null); setHasFailed(false); setIsPreparing(true); isFresh.current = true; setIsManual(true); setRun((count) => count + 1); };
  const stop = () => {
    setIsPreparing(false);
    setIsManual(false);
    if (!(auto.isFinal && isOn)) { screen.clear(); dropShown(); setResting({ spec, mannequin, construction, byUser: true }); return; }
    // Free mode: the cloth is the garment. Sewn and still, it stays (a run asked for and not yet on screen is called off); stopped
    // while sewing, the garment last at rest comes back; sewn for an earlier size, or with none, this one is worked out out of sight.
    if (phase === "still" && screen.shown) return void (isPreparing && setRun((count) => count + 1));
    const back = screen.keptFor(spec, mannequin);
    if (!back) { screen.clear(); dropShown(); setRun((count) => count + 1); return; }
    screen.show(back.link); setLink(back.link); setPhase("still"); setStage(null);
    if (!back.isCurrent) setRun((count) => count + 1);
  };
  // While the cloth is not on, nothing of it is drawn, whatever a late frame left behind.
  const nextStage = () => screen.shown?.nextStage();
  return { isOn, isManual, isPreparing: isManual && isPreparing, link: isOn ? link : null, phase: isOn ? phase : null, stage: isOn ? stage : null, hasFailed, start, stop, nextStage };
}
