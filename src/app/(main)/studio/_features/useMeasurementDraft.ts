"use client";

import { useState } from "react";

type MeasurementLimits = { value: number; min: number; max: number; onChange: (value: number) => void };

/**
 * Typed measurement field: keeps what the user is typing as text (so "1" on the way to "104" is not
 * clamped), then on commit reads "96,5" or "96.5", rounds to 0.5 cm and clamps to the allowed range.
 */
export function useMeasurementDraft({ value, min, max, onChange }: MeasurementLimits) {
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    if (draft === null) return;
    const typed = Number(draft.replace(",", ".").trim());
    setDraft(null);
    if (draft.trim() === "" || !Number.isFinite(typed)) return;
    onChange(Math.min(max, Math.max(min, Math.round(typed * 2) / 2)));
  };

  return {
    text: draft ?? String(value),
    edit: (next: string) => setDraft(next),
    commit,
    cancel: () => setDraft(null),
  };
}
