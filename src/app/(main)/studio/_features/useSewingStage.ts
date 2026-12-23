"use client";

import { useSyncExternalStore } from "react";
import { sewingStageStore } from "./sewingStageStore";

/** The assembly step «Амьдаар оёх» is sewing now (from 0), or null. */
export function useSewingStage(): number | null {
  return useSyncExternalStore(sewingStageStore.subscribe, sewingStageStore.get, () => null);
}
