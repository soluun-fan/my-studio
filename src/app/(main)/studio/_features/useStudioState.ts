"use client";

import { useMemo, useState } from "react";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec, MeasurementKey, StyleOptions } from "@/types/pattern";
import { buildSewingSteps } from "./buildSewingSteps";
import { estimateYardage } from "@/lib/pattern/estimateYardage";

/** Garment spec plus everything derived from it (pattern, steps, yardage), recalculated live. */
export function useStudioState(initialSpec: GarmentSpec, stepText: Dictionary["sewing"]["steps"]) {
  const [spec, setSpec] = useState<GarmentSpec>(initialSpec);

  const pattern = useMemo(() => draftPattern(spec), [spec]);
  const steps = useMemo(() => buildSewingSteps(spec, stepText), [spec, stepText]);
  const yardage = useMemo(() => estimateYardage(pattern), [pattern]);

  const setMeasurement = (key: MeasurementKey, value: number) =>
    setSpec((prev) => ({ ...prev, measurements: { ...prev.measurements, [key]: value } }));

  const setStyle = <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) =>
    setSpec((prev) => ({ ...prev, style: { ...prev.style, [key]: value } }));

  return { spec, pattern, steps, yardage, setSpec, setMeasurement, setStyle };
}
