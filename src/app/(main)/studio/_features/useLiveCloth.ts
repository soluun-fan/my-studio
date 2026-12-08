"use client";

import { useEffect, useRef, useState } from "react";
import { wearerOf } from "@/lib/garment/wearerOf";
import type { FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { LivePhase } from "@/types/live";
import type { GarmentSpec } from "@/types/pattern";
import { fetchMannequin } from "./fetchMannequin";
import { LiveClothLink } from "./LiveClothLink";

/** Wait (ms) for a dragged slider to rest before sewing the garment anew. */
const PAUSE = 250;

/**
 * Live cloth: once started, the garment is sewn and draped in the browser while you watch, and can be pulled. A new design or
 * mannequin is sewn from the start; a new fabric only changes how the cloth hangs. `link` is what to draw, null until it is ready.
 */
export function useLiveCloth(spec: GarmentSpec, fabric: FabricId, mannequin: MannequinSettings, construction?: "ruffle") {
  const [isOn, setIsOn] = useState(false);
  const [run, setRun] = useState(0);
  const [link, setLink] = useState<LiveClothLink | null>(null);
  const [phase, setPhase] = useState<LivePhase | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const newest = useRef(fabric);

  useEffect(() => {
    newest.current = fabric;
    link?.changeFabric(fabric);
  }, [link, fabric]);

  useEffect(() => {
    if (!isOn) return;
    let current: LiveClothLink | null = null, isOver = false;
    const fail = () => { if (!isOver) { setHasFailed(true); setIsOn(false); } };
    const timer = setTimeout(async () => {
      try {
        const wearer = wearerOf(spec, mannequin);
        const [body, relaxed] = await Promise.all([fetchMannequin(wearer), fetchMannequin({ ...wearer, mannequin: { ...wearer.mannequin, pose: "relaxed" } })]);
        if (isOver) return;
        const made = new LiveClothLink({ spec, fabric: newest.current, wearer, body, relaxed, construction }, { onReady: () => setLink(made), onPhase: setPhase, onFail: fail });
        current = made;
      } catch {
        fail();
      }
    }, PAUSE);
    return () => { isOver = true; clearTimeout(timer); current?.stop(); setLink(null); setPhase(null); };
  }, [isOn, run, spec, mannequin, construction]);

  const start = () => { setHasFailed(false); setIsOn(true); setRun((count) => count + 1); };
  return { isOn, link, phase, hasFailed, start, stop: () => setIsOn(false) };
}
