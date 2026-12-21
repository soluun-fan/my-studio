"use client";

import { useEffect, useState } from "react";
import type { GarmentSpec } from "@/types/pattern";
import type { SeamGroup } from "@/types/seamList";

/** Wait this long (ms) after the last edit before measuring, so dragging a point does not ask on every move. */
const SETTLE_MS = 400;

/**
 * The drafted seams of the garment as the seam list shows them (C4/C5), measured on the server (`/studio/seams`) after each edit
 * settles. While a newer spec is being measured the last list stays; `hasFailed` when the last ask did not answer. No spec: nothing
 * is asked (a caller that needs the list only now and then).
 */
export function useSeamList(spec: GarmentSpec | null) {
  const [state, setState] = useState<{ groups: SeamGroup[] | null; hasFailed: boolean }>({ groups: null, hasFailed: false });
  useEffect(() => {
    if (!spec) return;
    const abort = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/studio/seams", { method: "POST", body: JSON.stringify(spec), signal: abort.signal, headers: { "Content-Type": "application/json" } });
        if (!response.ok) throw new Error(String(response.status));
        const groups = (await response.json()) as SeamGroup[];
        setState({ groups, hasFailed: false });
      } catch {
        if (!abort.signal.aborted) setState((last) => ({ ...last, hasFailed: true }));
      }
    }, SETTLE_MS);
    return () => { window.clearTimeout(timer); abort.abort(); };
  }, [spec]);
  return state;
}
