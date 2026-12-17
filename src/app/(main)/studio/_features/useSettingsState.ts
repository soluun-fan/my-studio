"use client";

import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { SAVED_DESIGN } from "@/lib/constants";
import type { StudioSettings } from "./StudioSettingsContext";
import { qualityCommands } from "./qualityCommands";
import { useRegisterCommands } from "./useRegisterCommands";

/** Before anything is saved. Free mode (plan P4) off: the server drapes, the live cloth previews. */
const FIRST: StudioSettings = { units: "cm", grid: false, snap: false, freeMode: false, quality: "normal" };
const settingsSchema = z.object({ units: z.enum(["cm", "in"]), grid: z.boolean(), snap: z.boolean(), freeMode: z.boolean().default(FIRST.freeMode), quality: z.enum(["fast", "normal", "fitting"]).default(FIRST.quality) });

/**
 * The Settings menu's units (cm / in), grid and snapping (plan A9) free mode (P4) and the simulation quality (D1, 3D Garment ▸ Simulation quality), kept in this browser. Theme and language have their own
 * homes (`useTheme`, the locale cookie) and are registered with the other workspace commands.
 */
export function useSettingsState(): StudioSettings {
  const [settings, setSettings] = useState<StudioSettings>(FIRST);
  const hasRestored = useRef(false);
  useEffect(() => {
    if (hasRestored.current) return;
    hasRestored.current = true;
    try {
      const saved = settingsSchema.safeParse(JSON.parse(window.localStorage.getItem(SAVED_DESIGN.settingsKey) ?? "null"));
      if (saved.success) { const found = saved.data; window.setTimeout(() => setSettings(found)); }
    } catch {
      // Unreadable storage: the first settings.
    }
  }, []);
  useEffect(() => {
    try { window.localStorage.setItem(SAVED_DESIGN.settingsKey, JSON.stringify(settings)); } catch { /* storage full or blocked */ }
  }, [settings]);
  const flip = (key: "grid" | "snap" | "freeMode") => () => setSettings((now) => ({ ...now, [key]: !now[key] }));
  useRegisterCommands({
    "settings.units": { run: () => setSettings((now) => ({ ...now, units: now.units === "cm" ? "in" : "cm" })), isEnabled: true, isChecked: settings.units === "in" },
    "settings.grid": { run: flip("grid"), isEnabled: true, isChecked: settings.grid },
    "settings.snap": { run: flip("snap"), isEnabled: true, isChecked: settings.snap },
    "settings.free": { run: flip("freeMode"), isEnabled: true, isChecked: settings.freeMode },
    ...qualityCommands(settings.quality, (quality) => setSettings((now) => ({ ...now, quality }))),
  });
  return settings;
}
