"use client";

import { useEffect, useRef, useState } from "react";
import { wearerOf } from "@/lib/garment/wearerOf";
import type { FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { CarriedCloth, LivePhase } from "@/types/live";
import type { GarmentSpec } from "@/types/pattern";
import { fetchMannequin } from "@/lib/mannequin/fetchMannequin";
import { LiveClothLink } from "./LiveClothLink";

/** Wait (ms) for a dragged slider to rest before sewing the garment anew. */
const PAUSE = 250;

/**
 * Live cloth: once started, the garment is sewn and draped in the browser while you watch, and can be pulled. An edited pattern
 * starts from the cloth as it hangs and settles to its new shape; a new garment or mannequin is sewn from the start; a new fabric
 * only changes how the cloth hangs. `link` is what to draw, null until it is ready.
 */
export function useLiveCloth(spec: GarmentSpec, fabric: FabricId, mannequin: MannequinSettings, construction?: "ruffle") {
  const [isOn, setIsOn] = useState(false);
  const [run, setRun] = useState(0);
  const [link, setLink] = useState<LiveClothLink | null>(null);
  const [phase, setPhase] = useState<LivePhase | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const newest = useRef(fabric);
  // The cloth as it hung when the last run stopped, and on what: a pattern edit on the same mannequin starts from it.
  const hanging = useRef<{ on: string; cloth: CarriedCloth } | null>(null);
  const isFresh = useRef(true);
  // The cloth on screen: through a pattern edit it stays there until the edited cloth is ready to take its place.
  const shown = useRef<LiveClothLink | null>(null);
  const dropShown = () => { shown.current?.stop(); shown.current = null; setLink(null); setPhase(null); };

  useEffect(() => {
    newest.current = fabric;
    link?.changeFabric(fabric);
  }, [link, fabric]);

  useEffect(() => {
    if (!isOn) return;
    const on = JSON.stringify([mannequin, construction ?? null]);
    const carried = !isFresh.current && hanging.current?.on === on ? hanging.current.cloth : undefined;
    isFresh.current = false;
    let current: LiveClothLink | null = null, isOver = false;
    const fail = () => { if (!isOver) { setHasFailed(true); dropShown(); setIsOn(false); } };
    const timer = setTimeout(async () => {
      if (!carried) dropShown();
      try {
        const wearer = wearerOf(spec, mannequin);
        const [body, relaxed] = await Promise.all([fetchMannequin(wearer), fetchMannequin({ ...wearer, mannequin: { ...wearer.mannequin, pose: "relaxed" } })]);
        if (isOver) return;
        const made = new LiveClothLink({ spec, fabric: newest.current, wearer, body, relaxed, construction, carried }, { onReady: () => { shown.current?.stop(); shown.current = made; setLink(made); }, onPhase: setPhase, onFail: fail });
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
  }, [isOn, run, spec, mannequin, construction]);

  useEffect(() => () => shown.current?.stop(), []);

  const start = () => { setHasFailed(false); isFresh.current = true; setIsOn(true); setRun((count) => count + 1); };
  return { isOn, link, phase, hasFailed, start, stop: () => { dropShown(); setIsOn(false); } };
}
