"use client";

import { useEffect } from "react";
import { sewingStageStore } from "./sewingStageStore";

/** Tells the rest of the page which assembly step the live cloth is sewing (`useSewingStage`), and that none is once it leaves. */
export function usePublishSewingStage(stage: number | null): void {
  useEffect(() => {
    sewingStageStore.set(stage);
    return () => sewingStageStore.set(null);
  }, [stage]);
}
