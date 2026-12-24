"use client";

import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { SAVED_DESIGN } from "@/lib/constants";
import type { StudioSettings } from "./StudioSettingsContext";
import { qualityCommands } from "./qualityCommands";
import { useRegisterCommands } from "./useRegisterCommands";

/**
 * Before anything is saved. Free mode (plan P4) on since 2026-12-24 (owner): the cloth in this browser is the garment and the
 * server drapes only on Fine drape, since a server drape takes 35 s to 2 min per garment and every edit asked for one.
 */
const FIRST: StudioSettings = { units: "cm", grid: false, snap: false, freeMode: true, quality: "normal" };
/** Settings saved before this carry a free mode nobody chose (every visit saved the old default, off): it is read as the new one. */
const FREE_CHOSEN = 2;
const settingsSchema = z.object({ units: z.enum(["cm", "in"]), grid: z.boolean(), snap: z.boolean(), freeMode: z.boolean().default(FIRST.freeMode), quality: z.enum(["fast", "normal", "fitting"]).default(FIRST.quality), version: z.number().optional() });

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
      if (saved.success) {
        const { version, ...found } = saved.data;
        const restored = version === FREE_CHOSEN ? found : { ...found, freeMode: FIRST.freeMode };
        window.setTimeout(() => setSettings(restored));
      }
    } catch {
      // Unreadable storage: the first settings.
    }
  }, []);
  useEffect(() => {
    try { window.localStorage.setItem(SAVED_DESIGN.settingsKey, JSON.stringify({ ...settings, version: FREE_CHOSEN })); } catch { /* storage full or blocked */ }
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
