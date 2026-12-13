"use client";

import { useEffect, useRef, useState } from "react";
import { SAVED_DESIGN } from "@/lib/constants";
import { deelInputSchema } from "@/lib/deel/deelInputSchema";
import type { DeelInput } from "@/types/deel";
import type { SaveStatus } from "./useDesignAutosave";

/** Where the deel's entries are kept in this browser, apart from the other garments' design. */
const STORAGE_KEY = "uran.studio.deel.v1";

/**
 * Keeps the deel's entries in this browser, as `useDesignAutosave` keeps the other garments: restored once after the page
 * loads (checked with `deelInputSchema`, so an old or edited save cannot break the draft), then saved after each change.
 */
export function useDeelAutosave(deel: DeelInput, onRestore: (deel: DeelInput) => void): SaveStatus {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const hasRestored = useRef(false);

  useEffect(() => {
    if (hasRestored.current) return;
    hasRestored.current = true;
    try {
      const saved = deelInputSchema.safeParse(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null"));
      if (saved.success) onRestore(saved.data);
    } catch {
      // Nothing readable saved: the deel starts from its demo entries.
    }
  }, [onRestore]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(deel));
        setStatus("saved");
      } catch {
        setStatus("error");
      }
    }, SAVED_DESIGN.delayMs);
    return () => window.clearTimeout(timer);
  }, [deel]);

  return status;
}
