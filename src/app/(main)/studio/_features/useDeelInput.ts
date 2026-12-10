"use client";

import { useMemo, useState } from "react";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { deelInputSchema } from "@/lib/deel/deelInputSchema";
import { draftDeel } from "@/lib/deel/draftDeel";
import type { DeelInput, DeelMeasurementsCm, DeelOptions } from "@/types/deel";

/** What the wearer typed, the last entries that passed the schema (`valid`, the same object until they change), and the deel drafted from those. */
export function useDeelInput() {
  const [entry, setEntry] = useState<DeelInput>(DEEL_DEMO_INPUT);
  const [valid, setValid] = useState<DeelInput>(DEEL_DEMO_INPUT);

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

  return { entry, valid, draft, isEntryValid, setMeasurement, setMeasurements, setOption };
}
