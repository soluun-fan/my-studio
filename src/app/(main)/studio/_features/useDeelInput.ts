"use client";

import { useCallback, useMemo, useState } from "react";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { deelInputSchema } from "@/lib/deel/deelInputSchema";
import { draftDeel } from "@/lib/deel/draftDeel";
import type { DeelInput, DeelMeasurementsCm, DeelOptions, DeelPhotoStart } from "@/types/deel";

/** The entries with the length and sleeve a photo showed put in. */
const withPhoto = (input: DeelInput, photo: DeelPhotoStart): DeelInput => ({ ...input, measurements: { ...input.measurements, ...photo } });

/**
 * What the wearer typed, the last entries that passed the schema (`valid`, the same object until they change), and the deel
 * drafted from those. `photo`: the length and sleeve a photo showed, kept over the demo's and over a restored save.
 */
export function useDeelInput(photo: DeelPhotoStart = {}) {
  const [entry, setEntry] = useState<DeelInput>(() => withPhoto(DEEL_DEMO_INPUT, photo));
  const [valid, setValid] = useState<DeelInput>(() => withPhoto(DEEL_DEMO_INPUT, photo));
  const { length, sleeve } = photo;

  const update = (next: DeelInput) => {
    setEntry(next);
    const parsed = deelInputSchema.safeParse(next);
    if (parsed.success) setValid(parsed.data);
  };

  const setMeasurement = (key: keyof DeelMeasurementsCm, value: number) =>
    update({ ...entry, measurements: { ...entry.measurements, [key]: value } });

  const setOption = <K extends keyof DeelOptions>(key: K, value: DeelOptions[K]) =>
    update({ ...entry, options: { ...entry.options, [key]: value } });

  /** A saved deel, already checked: shown as it was saved, with the photo's lengths when it came from one. */
  const restore = useCallback((saved: DeelInput) => {
    const shown = withPhoto(saved, { ...(length !== undefined && { length }), ...(sleeve !== undefined && { sleeve }) });
    setEntry(shown);
    setValid(shown);
  }, [length, sleeve]);

  const draft = useMemo(() => draftDeel(valid), [valid]);
  const isEntryValid = deelInputSchema.safeParse(entry).success;

  return { entry, valid, draft, isEntryValid, setMeasurement, setOption, restore };
}
