"use client";

import { useState } from "react";
import type { DeelMeasurementsCm } from "@/types/deel";
import { DEEL_MEASURE_FIELDS } from "./deelMeasureFields";
import type { DeelMeasureKey } from "./deelMeasureFields";

/**
 * The typed values (empty at first: nothing is filled in for the wearer), which are out of range, and, once all five are
 * typed and in range, the deel measurements and the height to apply.
 */
export function useDeelMeasureForm() {
  const [typed, setTyped] = useState<Record<DeelMeasureKey, string>>({ height: "", bust: "", hip: "", length: "", sleeve: "" });
  const numberOf = (key: DeelMeasureKey) => Number(typed[key].trim().replace(",", "."));
  const isWrong = (field: (typeof DEEL_MEASURE_FIELDS)[number]) => {
    if (!typed[field.key].trim()) return false;
    const value = numberOf(field.key);
    return !Number.isFinite(value) || value < field.min || value > field.max;
  };
  const isComplete = DEEL_MEASURE_FIELDS.every((field) => typed[field.key].trim() && !isWrong(field));
  const result = isComplete
    ? { height: numberOf("height"), measurements: { bust: numberOf("bust"), hip: numberOf("hip"), length: numberOf("length"), sleeve: numberOf("sleeve") } satisfies Partial<DeelMeasurementsCm> }
    : null;
  const type = (key: DeelMeasureKey, value: string) => setTyped((current) => ({ ...current, [key]: value }));
  return { typed, type, isWrong, result };
}
