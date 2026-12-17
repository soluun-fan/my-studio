import type { SimulationQuality } from "@/types/quality";
import { createContext } from "react";

/**
 * The studio's settings (plan A9): length units shown, the cm grid on the pattern sheet, snapping of dragged points to it, and
 * free mode (P4: the live cloth in this browser is the final 3D; the server drapes only when asked).
 */
export type StudioSettings = { units: "cm" | "in"; grid: boolean; snap: boolean; freeMode: boolean; /** Simulation quality (plan D1) for every drape, server and live. */ quality: SimulationQuality };

/** What the 2D and 3D windows read; outside the studio, cm without grid or snapping, draped by the server. */
export const StudioSettingsContext = createContext<StudioSettings>({ units: "cm", grid: false, snap: false, freeMode: false, quality: "normal" });
