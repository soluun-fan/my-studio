"use client";

import { useEffect, useState } from "react";
import type { GarmentDisplay } from "@/types/garment3d";
import { DEFAULT_GARMENT_DISPLAY } from "./defaultGarmentDisplay";
import { garmentDisplaySchema } from "./garmentDisplaySchema";
import { useRegisterCommands } from "./useRegisterCommands";

const STORAGE_KEY = "uran.studio.display.v1";

const on = (display: GarmentDisplay, toggle: (key: keyof GarmentDisplay) => void, key: keyof GarmentDisplay) => ({ run: () => toggle(key), isEnabled: true, isChecked: display[key] });
/** Lines the studio does not draw yet: offered greyed out. */
const LATER = { run: () => {}, isEnabled: false, isChecked: false };

/**
 * What the 3D window shows (3D Garment › Display): a view setting kept in this browser, not in the undo history or the project.
 * Render only: the simulation never sees it. Read after the page loads, as storage does not exist during server rendering.
 */
export function useGarmentDisplay(): GarmentDisplay {
  const [display, setDisplay] = useState<GarmentDisplay>(DEFAULT_GARMENT_DISPLAY);
  const [isLoaded, setIsLoaded] = useState(false);
  useEffect(() => {
    let saved: GarmentDisplay | null = null;
    try {
      const parsed = garmentDisplaySchema.safeParse(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null"));
      saved = parsed.success ? parsed.data : null;
    } catch { /* storage blocked or broken: the usual display */ }
    const timer = window.setTimeout(() => { if (saved) setDisplay(saved); setIsLoaded(true); }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!isLoaded) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(display)); } catch { /* storage blocked: it lasts this visit */ }
  }, [display, isLoaded]);
  const toggle = (key: keyof GarmentDisplay) => setDisplay((current) => ({ ...current, [key]: !current[key] }));
  useRegisterCommands({
    "display.outlines": on(display, toggle, "outlines"), "display.seams": on(display, toggle, "seams"), "display.mesh": on(display, toggle, "mesh"),
    "display.avatar": on(display, toggle, "avatar"), "display.xray": on(display, toggle, "xray"),
    "display.stitches": LATER, "display.internalLines": LATER,
  });
  return display;
}
