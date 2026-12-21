"use client";

import { useEffect, useState } from "react";
import type { ViewMode } from "@/types/garment3d";
import type { StudioCommandId } from "@/types/studioCommands";
import { useCommandStore } from "./useCommandStore";
import { useCommandStates } from "./useCommandStates";

/** Open the working canvas and dispatch the same commands as the menus. */
export function useTrimActions(onViewMode: (mode: ViewMode) => void) {
  const store = useCommandStore(), states = useCommandStates();
  const [added, setAdded] = useState<{ id: StudioCommandId } | null>(null);
  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(null), 6000);
    return () => window.clearTimeout(timer);
  }, [added]);
  const showPattern = () => {
    onViewMode(window.innerWidth >= 1024 ? "split" : "pattern");
    store.run("pattern.zoomFit");
  };
  const pickTool = (id: StudioCommandId) => { showPattern(); store.run(id); };
  const add = (id: StudioCommandId) => {
    if (!store.run(id)) return;
    showPattern();
    setAdded({ id });
  };
  return { states, added: added?.id, add, pickTool, showPattern, showGarment: () => onViewMode("3d") };
}
