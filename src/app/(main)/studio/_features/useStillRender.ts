"use client";

import { useState } from "react";
import { downloadFile } from "@/lib/projects/downloadFile";
import type { StillSettings } from "@/types/renderStill";
import { garmentFileName } from "./garmentFileName";
import { useRegisterCommands } from "./useRegisterCommands";

/**
 * Render ▸ High-quality render… (I1): whether its dialog is open, the still being rendered, and whether the last one failed. A
 * finished still downloads as "<garment>-4k.png" and closes the dialog; a failed one keeps it open with a note.
 */
export function useStillRender(name: string, isAvailable: boolean) {
  const [isOpen, setIsOpen] = useState(false);
  const [asked, setAsked] = useState<StillSettings | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  useRegisterCommands({ "render.still": { run: () => setIsOpen(true), isEnabled: isAvailable && asked === null } });
  const render = (settings: StillSettings) => { setHasFailed(false); setAsked(settings); };
  const taken = (still: Blob | null) => {
    if (still && asked) {
      downloadFile(still, garmentFileName(`${name}-${asked.size}`, "png"), "image/png");
      setIsOpen(false);
    }
    setHasFailed(!still);
    setAsked(null);
  };
  return { isOpen: isOpen && isAvailable, close: () => setIsOpen(false), asked, hasFailed, render, taken };
}
