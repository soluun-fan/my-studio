"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { deelInputSchema } from "@/lib/deel/deelInputSchema";
import { draftDeel } from "@/lib/deel/draftDeel";
import type { DeelInput, DeelMeasurementsCm, DeelOptions } from "@/types/deel";
import type { DeelStyle } from "@/types/deelPattern";
import { deelLengthOf } from "./deelLengthOf";
import { readDeelStyleParams } from "./readDeelStyleParams";

/** Height (cm) a photo's named length is first measured on, until the wearer's own measurements are typed. */
const FIRST_HEIGHT = 165;

/** The demo entries with what a photo's deel shows: its flare, fitted waist and length. */
const styledInput = (style: DeelStyle | null): DeelInput => {
  if (!style) return DEEL_DEMO_INPUT;
  const { measurements, options } = DEEL_DEMO_INPUT;
  return {
    measurements: { ...measurements, length: style.length ? deelLengthOf(style.length, FIRST_HEIGHT) : measurements.length },
    options: { ...options, hemFlare: style.hemFlare ?? options.hemFlare, fittedWaist: style.fitted || options.fittedWaist },
  };
};

/**
 * What the wearer typed, the last entries that passed the schema (`valid`, the same object until they change), the deel drafted
 * from those, and the style a photo link carries (`style`, null without one), which also sets the first entries.
 */
export function useDeelInput() {
  const searchParams = useSearchParams();
  const [style] = useState(() => readDeelStyleParams(new URLSearchParams(searchParams.toString())));
  const [entry, setEntry] = useState<DeelInput>(() => styledInput(style));
  const [valid, setValid] = useState<DeelInput>(entry);

  const update = (next: DeelInput) => {
    setEntry(next);
    const parsed = deelInputSchema.safeParse(next);
    if (parsed.success) setValid(parsed.data);
  };

  const setMeasurement = (key: keyof DeelMeasurementsCm, value: number) =>
    update({ ...entry, measurements: { ...entry.measurements, [key]: value } });

  const setMeasurements = (change: Partial<DeelMeasurementsCm>) => update({ ...entry, measurements: { ...entry.measurements, ...change } });

  const setOption = <K extends keyof DeelOptions>(key: K, value: DeelOptions[K]) =>
    update({ ...entry, options: { ...entry.options, [key]: value } });

  const draft = useMemo(() => draftDeel(valid), [valid]);
  const isEntryValid = deelInputSchema.safeParse(entry).success;

  return { entry, valid, draft, isEntryValid, style, setMeasurement, setMeasurements, setOption };
}
