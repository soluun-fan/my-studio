"use client";

import { useMemo, useState } from "react";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { Dictionary } from "@/types/i18n";
import type { GarmentKind, GarmentSpec, MeasurementKey, PieceId, Point, StyleOptions } from "@/types/pattern";
import { buildSewingSteps } from "./buildSewingSteps";
import { withPointMoved } from "./withPointMoved";
import { estimateYardage } from "@/lib/pattern/estimateYardage";

/** Garment spec plus everything derived from it (pattern, steps, yardage), recalculated live. */
export function useStudioState(initialSpec: GarmentSpec, stepText: Dictionary["sewing"]) {
  const [spec, setSpec] = useState<GarmentSpec>(initialSpec);

  const pattern = useMemo(() => draftPattern(spec), [spec]);
  const yardage = useMemo(() => estimateYardage(pattern), [pattern]);
  const steps = useMemo(() => buildSewingSteps(spec, stepText, yardage.layout), [spec, stepText, yardage.layout]);

  const setMeasurement = (key: MeasurementKey, value: number) =>
    setSpec((prev) => ({ ...prev, measurements: { ...prev.measurements, [key]: value } }));

  const setKind = (kind: GarmentKind) => setSpec((prev) => applyGarmentKind(prev, kind));

  const setStyle = <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) =>
    setSpec((prev) => ({ ...prev, style: { ...prev.style, [key]: value } }));

  /** An outline point dragged in the 2D pattern (null puts it back), and every moved point put back. */
  const movePoint = (piece: PieceId, point: string, offset: Point | null) => setSpec((prev) => withPointMoved(prev, piece, point, offset));
  const resetPoints = () => setSpec((prev) => ({ ...prev, pointMoves: undefined }));

  return { spec, pattern, steps, yardage, setSpec, setKind, setMeasurement, setStyle, movePoint, resetPoints };
}
